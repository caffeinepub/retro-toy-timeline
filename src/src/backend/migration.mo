import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";

module {
  type ToyId = Nat;

  type OldToy = {
    name : Text;
    year : Nat;
    manufacturer : Text;
    description : Text;
    series : Text;
    imageUrl : ?Storage.ExternalBlob;
  };

  type NewToy = {
    id : ToyId;
    name : Text;
    year : Nat;
    manufacturer : Text;
    series : Text;
    description : Text;
    image : ?Storage.ExternalBlob;
  };

  type OldActor = {
    toys : Map.Map<ToyId, OldToy>;
    adminUsers : Map.Map<Principal, Bool>;
    nextToyId : ToyId;
    fromDecade : Nat;
    toDecade : Nat;
  };

  type NewActor = {
    toys : Map.Map<ToyId, NewToy>;
    admins : Map.Map<Principal, ()>;
    nextToyId : ToyId;
  };

  public func run(old : OldActor) : NewActor {
    let newToysMap = old.toys.map<ToyId, OldToy, NewToy>(
      func(id, oldToy) {
        {
          id;
          name = oldToy.name;
          year = oldToy.year;
          manufacturer = oldToy.manufacturer;
          series = oldToy.series;
          description = oldToy.description;
          image = oldToy.imageUrl;
        };
      }
    );

    let newAdminsMap = old.adminUsers.map(
      func(_k, _v) { () }
    );

    {
      toys = newToysMap;
      admins = newAdminsMap;
      nextToyId = old.nextToyId;
    };
  };
};
