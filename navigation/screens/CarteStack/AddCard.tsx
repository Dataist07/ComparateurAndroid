import { 
    View, 
    Text, 
    StyleSheet, 
    TouchableOpacity,  
    TextInput,
    Button,
    Alert,
    ActivityIndicator,
    TouchableWithoutFeedback,
    Keyboard
} from 'react-native';
import React, { useEffect, useState, useRef } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from "@react-navigation/native";
import { Camera, CameraView } from 'expo-camera';
import { BannerAd, BannerAdSize, TestIds, InterstitialAd, AdEventType, RewardedInterstitialAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import { cardInter } from '../../../component/idAdmob';


const adInterId = __DEV__ ? TestIds.INTERSTITIAL : cardInter;

const interstitial = InterstitialAd.createForAdRequest(adInterId , {
  requestNonPersonalizedAdsOnly: true
});

const AddCards = () => {
    //interstital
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

    const [nameCard, setNameCard] = useState('');
    const [numCard, setNumCard] = useState('');
    const navigation = useNavigation();
    
    const handleAddCard = async () => {
        try {
            // Check if nameCard or numCard is empty
            if (!nameCard.trim() || !numCard.trim()) {
                // If any field is empty, display an alert
                Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
                return;
            }
            // Retrieve the existing list of cards from AsyncStorage
            const storedListCards = await AsyncStorage.getItem('listCards');
            let listCardsToStore = [];

            // If there is an existing list, parse it from JSON
            if (storedListCards) {
                listCardsToStore = JSON.parse(storedListCards);
            }

            // Add the new card to the list
            listCardsToStore.push({ nameCard, numCard: numCard });

            // Save the updated list of cards to AsyncStorage
            await AsyncStorage.setItem('listCards', JSON.stringify(listCardsToStore));

            // Navigate to the next screen
            navigation.navigate("Liste des cartes", {listCardsToStore});
         
        } catch (error) {
            console.error('Erreur de sauvegarde de la carte:', error);
        }
    };

    //Barcode scanner
    const [hasPermission, setHasPermission] = useState(null);
    const [scanned, setScanned] = useState(false);
    
    useEffect(() => {
        const getCameraPermissions = async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        };

        getCameraPermissions();
    }, []);

    const handleBarCodeScanned = (data ) => {
        setScanned(true);
        alert(`Les données du code barre ont été scanné: ${data}! Veuillez donner un nom à la carte et appuyer sur Enregistrer la carte.`);
        setNumCard(data);
    };

    if (hasPermission === null) {
        return <Text style={styles.infoText}>Demande d'accès à la caméra</Text>;
    }
    if (hasPermission === false) {
        return <Text style={styles.infoText}>Pas d'accès à la caméra</Text>;
    }


    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={styles.container}>
                <View style={styles.containerCamera}>
                    <CameraView
                        style={StyleSheet.absoluteFillObject}
                        facing="back"
                        barcodeScannerSettings={{
                            barCodeTypes: [
                                'ean13',       // very common on loyalty cards
                                'ean8',
                                'code128',     // most store/fidelity cards
                                'code39',
                                'upc_a',
                                'upc_e',
                                'itf14',
                                'pdf417',      // sometimes used
                                'qr',          // if some cards have QR
                            ],
                        }}
                        onBarcodeScanned={({ data }) => {
                            if (data && !scanned) {
                                //console.log(data);
                                handleBarCodeScanned(data);
                            }
                        }}
                     
                    />
                    {scanned && <Button title={"Tapper sur l'écran pour rescanner"} onPress={() => setScanned(false)} />}
                </View>
                <TextInput
                    value={nameCard}
                    style={styles.input}
                    placeholder="Nom de la carte" // French placeholder text
                    onChangeText={setNameCard}
                    placeholderTextColor="#aaa" // Faded placeholder text
                />
            
                <TextInput
                    value={numCard}
                    style={styles.input}
                    placeholder="Numero de la carte" // French placeholder text
                    onChangeText={setNumCard} // Allow only numbers
                    placeholderTextColor="#aaa" // Faded placeholder text
                />

                {//interstitialLoaded ? 
                    <TouchableOpacity
                        onPress={() =>{ 
                            
                            handleAddCard(); 
                            //interstitial.show();
                        }} 
                    
                        style={styles.button}
                    >
                        <Text style={styles.infoText}>Enregistrer la carte</Text>
                    </TouchableOpacity>
                //: <ActivityIndicator/>
                }  
            
            </View>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 10,
        justifyContent: 'center',
    },
    containerCamera:{
        flex: 1,
        paddingHorizontal: 10,
        justifyContent: 'center',
    },
    input: {
        marginVertical: 10,
        height: 50,
        borderWidth: 1,
        borderRadius: 8, // Rounded corners
        padding: 10,
        backgroundColor: '#fff',
        },
    button: {
        backgroundColor: '#FFDB14',
        borderRadius: 7,
        marginHorizontal: 10,
        paddingHorizontal: 5,
        paddingVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 45,
        marginVertical: 5,
        borderColor: "#1E262F",
        borderWidth: 1,
    },
    infoText: {
        fontSize: 16,
        textAlign: 'center',
        alignItems: 'center',
        color: "#1E262F",
        fontWeight: '700',
    },
    //Camera
    camera: {
        flex: 1,
      },

      
});

export default AddCards;
