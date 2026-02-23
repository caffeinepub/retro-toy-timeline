import Principal "mo:core/Principal";
import Map "mo:core/Map";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Storage "blob-storage/Storage";

import MixinStorage "blob-storage/Mixin";
import Migration "migration";
(with migration = Migration.run)
actor {
  include MixinStorage();

  type ToyId = Nat;

  type Toy = {
    id : ToyId;
    name : Text;
    year : Nat;
    manufacturer : Text;
    series : Text;
    description : Text;
    image : ?Storage.ExternalBlob;
  };

  let toys = Map.empty<ToyId, Toy>();
  let admins = Map.empty<Principal, ()>();
  var nextToyId : ToyId = 1;

  // Add Admin for testing, should be a controller check
  public shared ({ caller }) func addAdmin(principal : Principal) : async () {
    if (isAdmin(caller)) {
      admins.add(principal, ());
    } else {
      Runtime.trap("Permission to add admin denied for user " # debug_show (caller) # "\n");
    };
  };

  // Add first admin to empty collection
  public shared ({ caller }) func addFirstAdmin(principal : Principal) : async () {
    if (isAdminsEmpty()) {
      admins.add(principal, ());
    } else {
      Runtime.trap("Admins collection is not empty. Cannot add first admin.");
    };
  };

  func isAdminsEmpty() : Bool {
    admins.size() == 0;
  };

  func isAdmin(principal : Principal) : Bool {
    admins.containsKey(principal);
  };

  // Create Toy (Admin Only)
  public shared ({ caller }) func createToy(name : Text, year : Nat, manufacturer : Text, series : Text, description : Text, image : ?Storage.ExternalBlob) : async ToyId {
    if (isAdmin(caller)) {
      let id = nextToyId;
      let newToy : Toy = {
        id;
        name;
        year;
        manufacturer;
        series;
        description;
        image;
      };
      toys.add(id, newToy);
      nextToyId += 1;
      id;
    } else {
      Runtime.trap("Permission to create toy denied for user " # debug_show (caller) # "\n");
    };
  };

  // Get Toys by Year Range
  public query ({ caller }) func getToysByYearRange(startYear : Nat, endYear : Nat) : async [Toy] {
    toys.values().toArray().filter(
      func(toy) {
        toy.year >= startYear and toy.year <= endYear;
      }
    );
  };

  // Get All Toys
  public query ({ caller }) func getAllToys() : async [Toy] {
    toys.values().toArray();
  };

  // Update Toy (Admin Only)
  public shared ({ caller }) func updateToy(id : ToyId, name : Text, year : Nat, manufacturer : Text, series : Text, description : Text, image : ?Storage.ExternalBlob) : async () {
    if (isAdmin(caller)) {
      switch (toys.get(id)) {
        case (null) {
          Runtime.trap("Toy not found for id " # id.toText());
        };
        case (?_) {
          let updatedToy : Toy = {
            id;
            name;
            year;
            manufacturer;
            series;
            description;
            image;
          };
          toys.add(id, updatedToy);
        };
      };
    } else {
      Runtime.trap("Permission to update toy denied for user " # debug_show (caller) # "\n");
    };
  };

  // Remove Toy (Admin Only)
  public shared ({ caller }) func removeToy(id : ToyId) : async () {
    if (isAdmin(caller)) {
      toys.remove(id);
    } else {
      Runtime.trap("Permission to remove toy denied for user " # debug_show (caller) # "\n");
    };
  };

  // Check if Toy Exists
  public query ({ caller }) func existsToy(id : ToyId) : async Bool {
    toys.containsKey(id);
  };

  // Get Admins
  public query ({ caller }) func getAdmins() : async [Principal] {
    admins.keys().toArray();
  };
};
