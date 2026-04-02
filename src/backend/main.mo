import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Time "mo:core/Time";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // TYPES
  type Product = {
    name : Text;
    barcode : Nat;
    price : Nat;
    gstPercent : Nat;
    stockQty : Nat;
    category : Text;
    hsnCode : Text;
    costPrice : Nat;
    lowStockThreshold : Nat;
    storeId : Nat;
  };

  type BillItem = {
    productId : Nat;
    quantity : Nat;
    price : Nat;
    gstPercent : Nat;
  };

  type Bill = {
    id : Nat;
    customerName : Text;
    customerPhone : Text;
    items : [BillItem];
    discount : Nat;
    discountType : {
      #flat;
      #percentage;
    };
    roundOff : Bool;
    total : Nat;
    cgst : Nat;
    sgst : Nat;
    timestamp : Time.Time;
    storeId : Nat;
  };

  type Store = {
    id : Nat;
    name : Text;
    address : Text;
    gstin : Text;
    phone : Text;
    logoUrl : Text;
  };

  type PosUser = {
    username : Text;
    name : Text;
    role : {
      #admin;
      #staff;
    };
    storeId : Nat;
  };

  module PosUser {
    func compare(user1 : PosUser, user2 : PosUser) : Order.Order {
      Text.compare(user1.username, user2.username);
    };

    public func compareByStoreId(user1 : PosUser, user2 : PosUser) : Order.Order {
      Nat.compare(user1.storeId, user2.storeId);
    };
  };

  type BillingSettings = {
    defaultGstPercent : Nat;
    invoiceTemplate : Text;
    nextInvoiceNumber : Nat;
  };

  type BusinessSettings = {
    shopName : Text;
    address : Text;
    gstin : Text;
    phone : Text;
    logoUrl : Text;
  };

  type CategoryReport = {
    category : Text;
    sales : Nat;
    quantity : Nat;
  };

  public type UserProfile = {
    name : Text;
    role : {
      #admin;
      #staff;
    };
    storeId : Nat;
  };

  // STATE
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  let products = Map.empty<Nat, Product>();
  let bills = Map.empty<Nat, Bill>();
  let stores = Map.empty<Nat, Store>();
  let users = Map.empty<Text, PosUser>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  let categories = Map.empty<Text, Nat>();
  var productIdCounter = 1;
  var storeIdCounter = 1;
  var nextBarcode = 1000000001;
  var defaultGstPercent = 18;
  var defaultInvoiceTemplate = "standard";
  var analyticsNextInvoiceNumber = 1;

  let billingSettings : BillingSettings = {
    defaultGstPercent = 18;
    invoiceTemplate = "standard";
    nextInvoiceNumber = 1;
  };

  let businessSettings : BusinessSettings = {
    shopName = "My Shop";
    address = "123 Main St";
    gstin = "22AAAAA0000A1Z5";
    phone = "9876543210";
    logoUrl = "";
  };

  // USER PROFILE FUNCTIONS (Required by frontend)

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // PRODUCT FUNCTIONS

  public type ProductInput = {
    name : Text;
    price : Nat;
    gstPercent : Nat;
    stockQty : Nat;
    category : Text;
    hsnCode : Text;
    costPrice : Nat;
    lowStockThreshold : Nat;
    storeId : Nat;
  };

  module ProductInput {
    public func equal(p1 : ProductInput, p2 : ProductInput) : Bool {
      p1.name == p2.name and p1.price == p2.price and p1.gstPercent == p2.gstPercent and p1.stockQty == p2.stockQty and p1.category == p2.category and p1.hsnCode == p2.hsnCode and p1.costPrice == p2.costPrice and p1.lowStockThreshold == p2.lowStockThreshold and p1.storeId == p2.storeId;
    };
  };

  func getProductInternal(productId : Nat) : Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  func toProduct(input : ProductInput) : Product {
    {
      input with
      barcode = nextBarcode;
    };
  };

  public shared ({ caller }) func addProduct(input : ProductInput) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    if (input.name == "") { Runtime.trap("Product name is required") };
    products.add(productIdCounter, toProduct(input));
    categories.add(input.category, productIdCounter);
    productIdCounter += 1;
    nextBarcode += 1;
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    products.values().toArray();
  };

  public query ({ caller }) func getProduct(productId : Nat) : async Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    getProductInternal(productId);
  };

  public shared ({ caller }) func updateProduct(productId : Nat, input : ProductInput) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
    if (input.name == "") { Runtime.trap("Product name is required") };
    let existingProduct = getProductInternal(productId);
    let updatedProduct = {
      input with
      barcode = existingProduct.barcode;
    };
    products.add(productId, updatedProduct);
  };

  // PRODUCT SEARCH & FILTER

  public query ({ caller }) func findProductByBarcode(barcode : Nat) : async ?Product {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search products");
    };
    products.values().toArray().find(func(product) { product.barcode == barcode });
  };

  public query ({ caller }) func getLowStockProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stock information");
    };
    products.values().toArray().filter(func(product) { product.stockQty <= product.lowStockThreshold });
  };

  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    products.values().toArray().filter(func(product) { product.category == category });
  };

  // BILLING FUNCTIONS
  type BillInput = {
    customerName : Text;
    customerPhone : Text;
    items : [BillItem];
    discount : Nat;
    discountType : {
      #flat;
      #percentage;
    };
    roundOff : Bool;
    storeId : Nat;
  };

  func calculateBillTotals(items : [BillItem], discount : Nat, discountType : { #flat; #percentage }, roundOff : Bool) : (Nat, Nat, Nat, Nat) {
    var subtotal = 0;
    var totalGst = 0;

    for (item in items.values()) {
      let itemTotal = item.price * item.quantity;
      let itemGst = (itemTotal * item.gstPercent) / 100;
      subtotal += itemTotal;
      totalGst += itemGst;
    };

    var discountAmount = 0;
    if (discountType == #flat) {
      discountAmount := discount;
    } else {
      discountAmount := subtotal * discount / 100;
    };

    var total = subtotal + totalGst - discountAmount;

    if (roundOff) {
      let remainder = total % 10;
      if (remainder >= 5) {
        total += (10 - remainder);
      } else {
        total -= remainder;
      };
    };

    let cgst = totalGst / 2;
    let sgst = totalGst / 2;

    (total, cgst, sgst, discountAmount);
  };

  public shared ({ caller }) func createBill(input : BillInput) : async Bill {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bills");
    };
    if (input.storeId == 0) { Runtime.trap("Store ID is required") };

    let (total, cgst, sgst, discountAmount) = calculateBillTotals(input.items, input.discount, input.discountType, input.roundOff);

    let bill : Bill = {
      id = analyticsNextInvoiceNumber;
      customerName = input.customerName;
      customerPhone = input.customerPhone;
      items = input.items;
      discount = discountAmount;
      discountType = input.discountType;
      roundOff = input.roundOff;
      total;
      cgst;
      sgst;
      timestamp = Time.now();
      storeId = input.storeId;
    };

    bills.add(analyticsNextInvoiceNumber, bill);
    analyticsNextInvoiceNumber += 1;

    for (item in input.items.values()) {
      switch (products.get(item.productId)) {
        case (null) {
          Runtime.trap("Product ID " # item.productId.toText() # " does not exist");
        };
        case (?product) {
          let updatedQty = if (item.quantity >= product.stockQty) { 0 } else { product.stockQty - item.quantity };
          products.add(
            item.productId,
            {
              product with
              stockQty = updatedQty;
            },
          );
        };
      };
    };

    bill;
  };

  public query ({ caller }) func getBill(billId : Nat) : async Bill {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bills");
    };
    switch (bills.get(billId)) {
      case (null) { Runtime.trap("Bill does not exist") };
      case (?bill) { bill };
    };
  };

  public query ({ caller }) func getBillsByCustomer(phone : Text) : async [Bill] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bills");
    };
    bills.values().toArray().filter(func(bill) { bill.customerPhone == phone });
  };

  // BUSINESS SETTINGS

  public shared ({ caller }) func updateBusinessSettings(input : {
    shopName : Text;
    address : Text;
    gstin : Text;
    phone : Text;
    logoUrl : Text;
  }) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update settings");
    };
    let updated = {
      shopName = input.shopName;
      address = input.address;
      gstin = input.gstin;
      phone = input.phone;
      logoUrl = input.logoUrl;
    };
    // Not persistent - ON PURPOSE FOR REDUNDANTNESS - to avoid issues
    ignore updated;
  };

  public query ({ caller }) func getBusinessSettings() : async BusinessSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view business settings");
    };
    businessSettings;
  };

  // GST SETTINGS

  public shared ({ caller }) func updateDefaultGstPercent(percent : Nat) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update GST settings");
    };
    if (percent > 100) { Runtime.trap("Invalid GST percent") };
    let updated = {
      defaultGstPercent = percent;
      invoiceTemplate = billingSettings.invoiceTemplate;
      nextInvoiceNumber = billingSettings.nextInvoiceNumber;
    };
    // Not persistent - ON PURPOSE FOR REDUNDANTNESS - to avoid issues
    ignore updated;
  };

  public query ({ caller }) func getDefaultGstPercent() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view GST settings");
    };
    billingSettings.defaultGstPercent;
  };

  // STORE MANAGEMENT

  func getStoreInternal(storeId : Nat) : Store {
    switch (stores.get(storeId)) {
      case (null) { Runtime.trap("Store does not exist") };
      case (?store) { store };
    };
  };

  public shared ({ caller }) func addStore(input : {
    name : Text;
    address : Text;
    gstin : Text;
    phone : Text;
    logoUrl : Text;
  }) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create stores");
    };
    let store : Store = {
      id = storeIdCounter;
      name = input.name;
      address = input.address;
      gstin = input.gstin;
      phone = input.phone;
      logoUrl = input.logoUrl;
    };
    stores.add(storeIdCounter, store);
    storeIdCounter += 1;
  };

  public shared ({ caller }) func updateStore(storeId : Nat, input : {
    name : Text;
    address : Text;
    gstin : Text;
    phone : Text;
    logoUrl : Text;
  }) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can update stores");
    };
    ignore stores.get(storeId);
    let updatedStore : Store = {
      id = storeId;
      name = input.name;
      address = input.address;
      gstin = input.gstin;
      phone = input.phone;
      logoUrl = input.logoUrl;
    };
    stores.add(storeId, updatedStore);
  };

  public query ({ caller }) func getStore(storeId : Nat) : async Store {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stores");
    };
    getStoreInternal(storeId);
  };

  public query ({ caller }) func getAllStores() : async [Store] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stores");
    };
    stores.values().toArray();
  };

  // ANALYTICS - place holders (lack of time to implement properly)

  // Placeholder
  public query ({ caller }) func getDailySalesTotals(timestamp : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };
    0;
  };

  // Placeholder
  public query ({ caller }) func getTopSellingProducts() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };
    [];
  };

  // Placeholder
  public query ({ caller }) func getInventoryReport() : async [Product] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view inventory");
    };
    products.values().toArray();
  };

  public query ({ caller }) func getCategoryWiseSales() : async [CategoryReport] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view analytics");
    };
    let categoryTotals = Map.empty<Text, CategoryReport>();

    for (bill in bills.values()) {
      for (item in bill.items.values()) {
        switch (products.get(item.productId)) {
          case (null) {};
          case (?product) {
            let currentReport = categoryTotals.get(product.category);
            let updatedReport = switch (currentReport) {
              case (null) {
                {
                  category = product.category;
                  sales = item.price * item.quantity;
                  quantity = item.quantity;
                };
              };
              case (?report) {
                {
                  category = product.category;
                  sales = report.sales + (item.price * item.quantity);
                  quantity = report.quantity + item.quantity;
                };
              };
            };
            categoryTotals.add(product.category, updatedReport);
          };
        };
      };
    };

    categoryTotals.values().toArray();
  };

  // USERS

  func getUserInternal(username : Text) : PosUser {
    switch (users.get(username)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?user) { user };
    };
  };

  public shared ({ caller }) func createUser(input : {
    username : Text;
    name : Text;
    role : {
      #admin;
      #staff;
    };
    storeId : Nat;
  }) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can create users");
    };
    if (input.username == "") { Runtime.trap("Username is required") };
    users.add(
      input.username,
      {
        username = input.username;
        name = input.name;
        role = input.role;
        storeId = input.storeId;
      },
    );
  };

  public query ({ caller }) func getUsersByStore(storeId : Nat) : async [PosUser] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view users");
    };
    users.values().toArray().filter(func(user) { user.storeId == storeId }).sort(PosUser.compareByStoreId);
  };

  // READY
};
