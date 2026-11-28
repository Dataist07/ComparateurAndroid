
import React, { useEffect, useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { useSelector, useDispatch  } from "react-redux";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  Image,
  ActivityIndicator
} from "react-native";
import InAppReview from 'react-native-in-app-review';
import { BannerAd, BannerAdSize, TestIds, InterstitialAd, AdEventType, RewardedInterstitialAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import Purchases from "react-native-purchases";
import { deleteCart } from "../../../store/CartSlice";
import { listProductBanner, listProductInter } from "../../../component/idAdmob";

const adUnitId = __DEV__ ? TestIds.BANNER : listProductBanner;

const adInterId = __DEV__ ? TestIds.INTERSTITIAL : listProductInter;

const interstitial = InterstitialAd.createForAdRequest(adInterId , {
  requestNonPersonalizedAdsOnly: true
});

const PricePerSupermarket = () => {

  const [interstitialLoaded, setInterstitialLoaded] = useState(false);

  const loadInterstitial = () => {
    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        setInterstitialLoaded(true);
      }
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        setInterstitialLoaded(false);
        interstitial.load();
      }
    );

    interstitial.load();

    return () => {
      unsubscribeClosed();
      unsubscribeLoaded();
    }
  }

  useEffect(() => {
    const unsubscribeInterstitialEvents = loadInterstitial();

    return () => {
      unsubscribeInterstitialEvents();
    };
  }, [])

  //info subscription
  const [hasSubscription, setHasSubscription] = useState(false);

  useEffect(() => {
    async function checkSubscription() {
      try {
        const customerInfo = await Purchases.getCustomerInfo();
        setHasSubscription(!!customerInfo.entitlements.active["Contributeur"]); // use your entitlement name
      } catch (e) {
        setHasSubscription(false);
      }
    }
    checkSubscription();
  }, []);

  const supermarketImages = {
    Carrefour: "https://www.suricats-consulting.com/wp-content/uploads/elementor/thumbs/logo-carrefour-pbeu20f8gik4rblzh5p2qs9ia9j2g813reop4w6dhs.png",
    CarrefourMarket: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT8cFCUEs4N-KPeKLmp8WVbpZTzUDQ4Kg2xPg&s",
    Auchan: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpsZLFUHjewgStjGBmSbydT84FnhVlxNDShA&s",
    Leclerc: "https://cdn.brandfetch.io/siplec.com/fallback/lettermark/theme/dark/h/256/w/256/icon?c=1bfwsmEH20zzEfSNTed",
    HyperIntermarche:"https://play-lh.googleusercontent.com/y8py7OoxNFqBibg-CZrmIACpVLocBOa7yy3U4F3S8G6Fqjljb7g8w-y4WhaGKtAbKzk",
    SuperIntermarche:"https://play-lh.googleusercontent.com/y8py7OoxNFqBibg-CZrmIACpVLocBOa7yy3U4F3S8G6Fqjljb7g8w-y4WhaGKtAbKzk",
    HyperU:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLDy_YkPY_XT4jV3UYlxP6jGqVqYHqDHjJXQ&s",
    SuperU:"data:image/png;base64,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",
    Lidl: 'data:image/png;base64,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'

  };
  const formatSupermarketName = (name) => {
    switch (name) {
      case "CarrefourMarket":
        return "Carrefour\nMarket";
      case "SuperU":
        return "Super U";
      case "HyperU":
        return "Hyper U";
      case "SuperIntermarche":
        return "Super\nIntermarche";
      case "HyperIntermarche":
        return "Hyper\nIntermarche";
      default:
        return name; // fallback to the original
    }
  };
  const cart = useSelector((state) => state.cart.cart);
  const navigation = useNavigation();
  const dispatch = useDispatch();

 

  // Group the items in the cart by the supermarket they belong to
  const groupedItems = cart.reduce(
    (acc, item) => {
      if (!acc[item.supermarket]) {
        acc[item.supermarket] = {
          items: [],
          totalPrice: 0,
          pricePerQuantitySum: 0, // Add new property to store sum of price_per_quantity
        };
      }
      acc[item.supermarket].items.push(item);
      acc[item.supermarket].totalPrice += item.prix_produit * item.quantity;
      acc[item.supermarket].pricePerQuantitySum += item.prix_ratio * 1; // Add price_per_quantity to sum
      return acc;
    },
    {}
  );

  // Convert the grouped items into an array of objects
  const cartData = Object.entries(groupedItems).map(
    ([supermarket, { items, totalPrice, pricePerQuantitySum }]) => ({
      supermarket,
      items,
      totalPrice: Number(totalPrice.toFixed(2)),
      meanPricePerQuantity: Number((pricePerQuantitySum / (items.length)).toFixed(2)), // Calculate mean price per quantity
      
    })
  );
  

  // Sort the cart by the total price in ascending order
  cartData.sort((a, b) => a.totalPrice - b.totalPrice);

  const handleDeleteCart = (supermarket) => {
    // You can implement the delete cart functionality here
    dispatch(deleteCart(supermarket));
    console.log(`Deleting cart for ${supermarket}`);
  };

  const askForReview = () => {
    if (InAppReview.isAvailable()) {
      InAppReview.RequestInAppReview()
        .then((hasFlowFinishedSuccessfully) => {
          console.log('In-app review flow completed? ', hasFlowFinishedSuccessfully);
        })
        .catch((error) => {
          console.warn('In-app review error: ', error);
        });
    }
  };

  return (
    <SafeAreaView style={styles.container}>

      {!hasSubscription 
        //&& interstitialLoaded 
        ? 
        <FlatList
          data={cartData}
          keyExtractor={(item) => item.supermarket}
          renderItem={({ item }) => (  
            <Pressable
              onPress={() =>{
                //interstitial.show();      
                askForReview();
                navigation.navigate("Liste de course", {
                  supermarket: item.supermarket,
                  totalPrice: item.totalPrice,
                })
                
              }
              }
            >
              <View style={[styles.cart, { borderColor: item.color }]}>
                <View style={styles.header}>
                  <Image
                    source={{ uri: supermarketImages[item.supermarket] }}
                    style={styles.supermarketImage}
                  />
                  <Text style={[styles.supermarket, { color: item.color }]}>
                    {formatSupermarketName(item.supermarket)}

                  </Text>
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDeleteCart(item.supermarket)}
                  >
                    <Text style={styles.deleteButtonText}>Supprimer</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.meanPricePerQuantity}>
                  Moyenne des prix/u: {item.meanPricePerQuantity} €
                </Text>
                <Text style={styles.totalPrice}>
                  Prix total: {item.totalPrice} €
                </Text>
              </View>
            </Pressable>
          )}
        />
        /*
        : !hasSubscription ? 
          (
            <View style={styles.text}>
              <ActivityIndicator/>
              <Text>Chargement</Text>
            </View>
          ) 
          */
          : 
            <FlatList
              data={cartData}
              keyExtractor={(item) => item.supermarket}
              renderItem={({ item }) => (  
                <Pressable
                  onPress={() =>{
                    askForReview();
                    navigation.navigate("Liste de course", {
                      supermarket: item.supermarket,
                      totalPrice: item.totalPrice,
                    })
                    
                  }
                  }
                >
                  <View style={[styles.cart, { borderColor: item.color }]}>
                    <View style={styles.header}>
                      <Image
                        source={{ uri: supermarketImages[item.supermarket] }}
                        style={styles.supermarketImage}
                      />
                      <Text style={[styles.supermarket, { color: item.color }]}>
                        {formatSupermarketName(item.supermarket)}

                      </Text>
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => handleDeleteCart(item.supermarket)}
                      >
                        <Text style={styles.deleteButtonText}>Supprimer</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.meanPricePerQuantity}>
                      Moyenne des prix/u: {item.meanPricePerQuantity} €
                    </Text>
                    <Text style={styles.totalPrice}>
                      Prix total: {item.totalPrice} €
                    </Text>
                  </View>
                </Pressable>
              )}
            />
      }

      {!hasSubscription && (
        <BannerAd 
          unitId={adUnitId}
          size={BannerAdSize.FULL_BANNER}
          requestOptions={{
            requestNonPersonalizedAdsOnly: true
          }}
        />
      )}
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 10,
  },
  cart: {
    marginVertical: 10,
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  supermarket: {
    fontSize: 24,
    fontWeight: "bold",
  },
  totalPrice: {
    marginTop: 5,
    fontSize: 18,
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor:'#FFDB14',
    borderRadius:7,
    marginHorizontal:5,
    paddingHorizontal:10,
    paddingVertical:5,
    alignItems: 'center',
    justifyContent: 'center',
    height: 45,
    width:110,
    borderColor: "#1E262F",
    borderWidth: 1,
  },
  deleteButtonText:{
    fontSize: 16,
    textAlign: 'center',
    color: "#1E262F",
    fontWeight: '700',
  },
  meanPricePerQuantity: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#777",
  },
  supermarketImage: {
    width: 50, // Adjust the width as needed
    height: 50, // Adjust the height as needed
    marginRight: 10,
  },
  text: {
    flex:1,
    alignItems: 'center',
    justifyContent: 'center',
   
  },
  
});

export default PricePerSupermarket;
