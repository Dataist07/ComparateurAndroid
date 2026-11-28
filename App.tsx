import { StatusBar } from 'expo-status-bar';
import MainContainer from './navigation/MainContainer';
import store from './store/store';
import {Provider, useSelector} from 'react-redux';
import { addDoc } from 'firebase/firestore'
import React, { useEffect, useState } from "react";
import { getAuth } from "firebase/auth";
import { 
  View, 
  SafeAreaView, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
// redux persist
import {PersistGate} from 'redux-persist/integration/react';
import {persistStore} from 'redux-persist';
import { cartRef } from './component/firebaseConfig';
import Purchases, { LOG_LEVEL } from 'react-native-purchases';
import { get } from 'react-native/Libraries/TurboModule/TurboModuleRegistry';

let persistor = persistStore(store);





export default function App() {
  useEffect(() => {
    Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

    if (Platform.OS === 'ios') {
       Purchases.configure({apiKey: "appl_EuITyDoxuyEaAeSOfYKBiIVlWCJ"});
    } else if (Platform.OS === 'android') {
       Purchases.configure({apiKey: "goog_YBnfYztPHNLxdIAzyflHoCSrycE"});
    }
    
    //getCustomerInfo();
  
  }, []);

  return(
    
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <KeyboardAvoidingView
          style={{flex: 1}}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          
            <View style={{flex: 1}}>
              <MainContainer />
              <StatusBar style="dark" />
            </View>

        </KeyboardAvoidingView>
      </PersistGate>
    </Provider>   
    );
  }
