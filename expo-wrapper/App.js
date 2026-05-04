import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View, Platform, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';

// ============================================================
// 🔧 CONFIGURE THIS: Replace with your PC's local IP address
//    Find it by running `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
//    and looking for the IPv4 address under your Wi-Fi adapter.
//
//    Use port 3000 for dev server, or 8080 for production build.
// ============================================================
const ALGOSIM_URL = 'http://192.168.1.100:3000';

export default function App() {
    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />
            {Platform.OS === 'web' ? (
                <View style={styles.webFallback}>
                    <iframe
                        src={ALGOSIM_URL}
                        style={{ width: '100%', height: '100%', border: 'none' }}
                    />
                </View>
            ) : (
                <WebView
                    source={{ uri: ALGOSIM_URL }}
                    style={styles.webview}
                    javaScriptEnabled={true}
                    domStorageEnabled={true}
                    startInLoadingState={true}
                    scalesPageToFit={true}
                    allowsInlineMediaPlayback={true}
                    mixedContentMode="compatibility"
                    originWhitelist={['*']}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f1012',
    },
    webview: {
        flex: 1,
        backgroundColor: '#0f1012',
    },
    webFallback: {
        flex: 1,
    },
});
