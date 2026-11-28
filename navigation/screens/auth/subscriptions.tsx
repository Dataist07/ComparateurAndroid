import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { 
    View, 
    Text, 
    Button,
    ActivityIndicator, 
    StyleSheet,
    TextInput,
    TouchableOpacity,
    Alert,
    TouchableWithoutFeedback,
    Keyboard,
    ScrollView,

} from 'react-native';

import React, { useEffect, useState } from "react"; 
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases, {
  PurchasesOfferings,
  PurchasesPackage,
} from "react-native-purchases";


const SubscriptionPlan = ({
  title,
  price,
  period,
  features,
  isPopular,
  onPress,
}: {
  title: string;
  price: string;
  period: string;
  features: string[];
  isPopular?: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
    <View style={[styles.planCard]}>

      <Text style={styles.planTitle}>{title}</Text>
      <View style={styles.priceContainer}>
        <Text style={styles.price}>{price}</Text>
        <Text style={styles.period}>/mois</Text>
      </View>

      <View style={styles.featuresContainer}>
        {features.map((feature, index) => (
          <View key={index} style={styles.featureRow}>
            <Ionicons name="checkmark-circle" size={20} color="#4ade80" />
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
      </View>
        <View style={styles.selectButton}>
          <Text style={styles.selectButtonText}>Sélectioner</Text>
        </View>
      
    </View>
  </TouchableOpacity>
);


const Subscriptions = () =>{

  const [offerings, setOfferings] = useState<PurchasesOfferings | null>(null);
  const [hasSubscription, setHasSubscription] = useState(false);

  useEffect(() => {
    getOfferings();
    checkSubscription();
  }, []);

  const handleSubscribe = async (pkg: PurchasesPackage) => {
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      if (
        typeof customerInfo.entitlements.active["Contributeur"] !== "undefined"
      ) {
        
      }
    } catch (e) {
      console.log("📢 error", e);
    }
  };

  async function getOfferings () {
    const offerings = await Purchases.getOfferings();
    if (
      offerings.current !== null &&
      offerings.current.availablePackages.length !== 0
    ) {  
      //console.log("offerings", JSON.stringify(offerings, null, 2));
      setOfferings(offerings);
    }
  }
  async function checkSubscription() {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      // Replace "Contributeur" with your entitlement identifier
      setHasSubscription(!!customerInfo.entitlements.active["Contributeur"]);
    } catch (e) {
      setHasSubscription(false);
    }
  }



return (
    <View style={styles.plansContainer}>
      
      <Text style={styles.textInfo}>
        {hasSubscription ? "Contributeur actif – merci pour votre soutien ❤️" : "Pas encore contributeur – rejoignez-nous !"}
      </Text>
   
      {offerings?.current?.availablePackages.map((pkg) => (
        <SubscriptionPlan
          key={pkg.identifier}
          title={pkg.product.title}
          price={pkg.product.priceString}
          period={pkg.packageType.toLowerCase() }
          features={[
            "Zéro pub, rien que l’essentiel",
            "Trouvez les meilleures offres en comparant jusqu’à 4 supermarchés",
            "Synchronisez et partagez vos listes de courses sur tous vos appareils",
          ]}
        onPress={() => handleSubscribe(pkg)}
        />
      ))}
    </View>
    );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  plansContainer: {
    paddingHorizontal: 20,
    gap: 20,
    paddingBottom: 20,
    backgroundColor: "#fff",
    height: "100%"
  },
  textInfo: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E262F",
    textAlign: "center",
    marginBottom: 10,
    marginTop: 30
  },
  planCard: {
    backgroundColor: '#FFDB14',
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#1E262F",
  },

  planTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1E262F",
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 20,
  },
  price: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#1E262F",
  },
  period: {
    fontSize: 18,
    color: "rgba(0, 0, 0, 0.7)",
    marginLeft: 5,
  },
  featuresContainer: {
    gap: 10,
    marginBottom: 20,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  featureText: {
    fontSize: 14,
    color: "rgba(0, 0, 0, 0.9)",
    flex: 1,
  },
  selectButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    borderColor: "#1E262F",
    borderWidth: 1,
    backgroundColor: "#FFDB14",
  },
  selectButtonText: {
    color: "#1E262F",
    fontSize: 16,
    fontWeight: "bold",
  },

});


export default Subscriptions;