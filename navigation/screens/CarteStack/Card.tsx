import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import Barcode from '@adrianso/react-native-barcode-builder';
import { BannerAd, BannerAdSize, TestIds, InterstitialAd, AdEventType, RewardedInterstitialAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import { cardBanner } from "../../../component/idAdmob";
import Purchases from "react-native-purchases";

const adUnitId = __DEV__ ? TestIds.BANNER : cardBanner;
const Cards = ({ route }) => {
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

    const { nameCard } = route.params;
    const [numCard, setNumCard] = useState('');
    const navigation = useNavigation();

    const fetchListCards = async () => {
        try {
            const storedListCards = await AsyncStorage.getItem('listCards');
            if (storedListCards) {
                const parsedListCards = JSON.parse(storedListCards);
                const card = parsedListCards.find(card => card.nameCard === nameCard);
                if (card) {
                    setNumCard(card.numCard);
                }
                console.log(card)
            }
        } catch (error) {
            console.error('Error fetching list of cards:', error);
        }
    };

    useEffect(() => {
        fetchListCards();
    }, []);

    const handleDeleteCard = async () => {
        try {
            const storedListCards = await AsyncStorage.getItem('listCards');
            if (storedListCards) {
                let parsedListCards = JSON.parse(storedListCards);
            
                // Show confirmation alert
                Alert.alert(
                    'Confirmation',
                    'Êtes-vous sûr de vouloir supprimer cette carte ?',
                    [
                        {
                            text: 'Annuler',
                            style: 'cancel',
                        },
                        {
                            text: 'Supprimer',
                            onPress: async () => {

                                // Filter out the card to be deleted
                                parsedListCards = parsedListCards.filter(card => card.nameCard !== nameCard);
                                // Update AsyncStorage with the filtered list
                                await AsyncStorage.setItem('listCards', JSON.stringify(parsedListCards));
                                // Navigate to the next screen
                                navigation.navigate("Liste des cartes");
                            },
                        },
                    ]
                );
            }
        } catch (error) {
            console.error('Error deleting card:', error);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>{nameCard}</Text>
            <View style={styles.container}>
                {numCard ?    
                    <Barcode 
                        value={numCard} 
                        format="CODE128" 
                    />
                : null}
            </View>
            <Text style={styles.infoText}>{numCard}</Text>
            <View style={styles.container2}>
                <TouchableOpacity onPress={handleDeleteCard} style={styles.deleteButton}>
                    <Text style={styles.deleteButtonText}>Supprimer la carte</Text>
                </TouchableOpacity>
            </View>
            {!hasSubscription && (
                <BannerAd 
                    unitId={adUnitId}
                    size={BannerAdSize.FULL_BANNER}
                    requestOptions={{
                    requestNonPersonalizedAdsOnly: true
                    }}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        justifyContent: 'center',
        backgroundColor: "#fff",
    },
    container2: {
        marginTop:130,
        marginBottom:50
    },
    title:{
        fontSize: 40,
        textAlign: 'center',
        color: "#1E262F",
        fontWeight: '700',
        marginVertical: 50,
    },
    infoText: {
        fontSize: 18,
        textAlign: 'center',
        color: "#1E262F",
        fontWeight: '700',
        marginVertical: 10,
    },
    deleteButton: {
        backgroundColor: '#FFDB14',
        borderRadius: 7,
        marginHorizontal: 10,
        paddingHorizontal: 5,
        paddingVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 45,
        marginTop: 20,
        borderColor: "#1E262F",
        borderWidth: 1,
    },
    deleteButtonText: {
        color: '#1E262F',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default Cards;
