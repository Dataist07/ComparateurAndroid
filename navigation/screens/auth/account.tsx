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
    Keyboard
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {FirebaseAuth} from '../../../component/firebaseConfig';
import { getAuth, deleteUser } from "firebase/auth";
import { openComposer } from "react-native-email-link";
import React, { useEffect, useState } from "react";
import { BannerAd, BannerAdSize, TestIds, InterstitialAd, AdEventType, RewardedInterstitialAd, RewardedAdEventType } from 'react-native-google-mobile-ads';
import Purchases from "react-native-purchases";

const adUnitId = __DEV__ ? TestIds.BANNER : 'ca-app-pub-1082484914143239/2328590649';

const Account = () =>{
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

    const navigation = useNavigation();
    //const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const handleSendEmail = async () => {
        try {
            await openComposer({
                to: "compar0797@gmail.com",
                subject : 'Avis client',
                body: body,
            });
            console.log('Email composition successful!');
        } catch (error) {
            console.error('Error sending email:', error);
            alert('Failed to send email. Please try again.');
        }
    };

    const handleDeletUser = () => {
        const auth = getAuth();
        const user = auth.currentUser;
        

        // Show confirmation alert
        Alert.alert(
            'Confirmation',
            'Êtes-vous sûr de vouloir supprimer ce compte ?',
            [
                {
                    text: 'Annuler',
                    style: 'cancel',
                },
                {
                    text: 'Supprimer',
                    onPress: () => {

                        deleteUser(user).then(() => {
                            // User deleted.
                          }).catch((error) => {
                            // An error ocurred
                            // ...
                          });
                    },
                },
            ]
        );

    };

    const handleSubscription = async () => {
        navigation.navigate("Contributions");
    };
return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.container}>
            
            <TouchableOpacity
                onPress={handleSubscription}
                style={styles.buttonSubscription}
            >
                <Text style={styles.infoText}>Pour le prix d’un café, soutenez notre travail et profitez d’une expérience sans publicité sur l’application en cliquant ici.</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Écrivez-nous</Text>

            <TextInput
                value={body}
                style={styles.input}
                placeholder="Message" // French placeholder text
                onChangeText={setBody}
                multiline={true} // Allow multiple lines for body content
                placeholderTextColor="#aaa" // Faded placeholder text
            />

            <TouchableOpacity 
                onPress={handleSendEmail} style={styles.buttonSend} >
                <Text style={styles.infoText} >Envoyer le message</Text>
            </TouchableOpacity>



            {/* Disconnect button with improved styling */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity 
                    onPress={() => FirebaseAuth.signOut()} style={styles.button} >
                    <Text style={styles.infoText} >Déconnexion</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    onPress={handleDeletUser} style={styles.buttonDelete} >
                    <Text style={styles.infoText} >Supprimer le compte</Text>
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
    </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 20,
        justifyContent: 'center',
        backgroundColor: "#fff",
        height: "100%"
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginTop:50
    },
    input: {
        marginVertical: 10,
        height: 100,
        
        borderWidth: 1,
        borderRadius: 8, // Rounded corners
        padding: 10,
        backgroundColor: '#fff',
    },
    button:{
        backgroundColor: '#FFDB14',
        borderRadius: 7,
        marginHorizontal: 10,
        paddingHorizontal: 5,
        paddingVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 45,
        marginTop:40,
        borderColor: "#1E262F",
        borderWidth: 1,
      },
    buttonSend:{
        backgroundColor: '#FFDB14',
        borderRadius: 7,
        marginHorizontal: 10,
        paddingHorizontal: 5,
        paddingVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 45,
        marginTop:0,
        borderColor: "#1E262F",
        borderWidth: 1,
    },
    buttonDelete:{
        backgroundColor:'#ff0000',
        borderRadius:7,
        marginHorizontal:10,
        paddingHorizontal:5,
        paddingVertical:5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 40,
        marginTop:40,
        borderColor: "#1E262F",
        borderWidth: 1,
      },
      infoText: {
        fontSize: 16,
        textAlign: 'center',
        color: "#1E262F",
        fontWeight: '700',
        
      },
    buttonContainer: {
        marginTop: 50,
        marginBottom:50,
    },    
    buttonSubscription: {
        backgroundColor: '#FFDB14',
        borderRadius: 7,
        marginHorizontal: 10,
        paddingHorizontal: 5,
        paddingVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        height: 80,
        marginTop:70,
        borderColor: "#1E262F",
        borderWidth: 1,
      },
});


export default Account;