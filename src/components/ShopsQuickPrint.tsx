import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import { PrintStep, Shop } from '@prinkout/types/quickPrint.types';

const ShopsQuickPrint = ({ handleShopSelection, setPrintStep }: {
    handleShopSelection: (shop: Shop) => void, setPrintStep: React.Dispatch<React.SetStateAction<PrintStep>>
}) => {

    const [shops] = useState<Shop[]>([]);

    return (
        <View style={styles.shopsContainer}>
            <Text style={styles.stepTitle}>Available Print Shops</Text>
            <Text style={styles.stepSubtitle}>Select a shop to continue</Text>

            {shops.map(shop => (
                <TouchableOpacity
                    key={shop.shopId}
                    style={styles.shopCard}
                    onPress={() => handleShopSelection(shop)}
                >
                    <Text style={styles.shopCardName}>{shop.shopName}</Text>
                    <Text style={styles.shopCardDistance}>{shop.distance}</Text>
                    <Text style={styles.shopCardStatus}>{shop.status}</Text>
                </TouchableOpacity>
            ))}

            <TouchableOpacity
                style={styles.backButton}
                onPress={() => setPrintStep("init")}
            >
                <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
        </View>
    )
}

export default ShopsQuickPrint;

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        justifyContent: "flex-end",
        maxHeight: '90%',
        backgroundColor: '#f5f5f5',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
    },
    // Header
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#000',
    },
    // Container
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        paddingBottom: 100,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 16,
        minHeight: '90%',
    },
    // Color Toggle
    colorToggleSection: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    toggleText: {
        fontSize: 16,
        fontWeight: '500',
        marginHorizontal: 16,
        color: '#333',
    },
    // Buttons
    printButton: {
        backgroundColor: '#000',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
    },
    printText: {
        color: '#fff',
        marginLeft: 8,
        fontSize: 16,
        fontWeight: '600',
    },
    addButton: {
        alignSelf: 'center',
        backgroundColor: '#666',
        borderRadius: 28,
        width: 56,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Steps
    stepTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 8,
    },
    stepSubtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
    },
    shopsContainer: {
        padding: 4,
    },
    shopCard: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
    },

    // Order Confirmation
    orderContainer: {
        flex: 1,
    },
    shopHeader: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        marginBottom: 20,
    },
    shopInfoRow: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    shopLogo: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 12,
        backgroundColor: '#f0f0f0',
    },
    shopInfo: {
        flex: 1,
        justifyContent: 'center',
    },
    shopName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
    },
    shopAddress: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    shopStatusRow: {
        flexDirection: 'row',
    },
    shopStatus: {
        fontSize: 12,
        color: '#999',
    },
    shopCardName: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    shopCardDistance: {
        fontSize: 14,
        color: '#666',
        marginBottom: 2,
    },
    shopCardStatus: {
        fontSize: 14,
        color: '#28a745',
        fontWeight: '500',
    },
    orderDetailsSection: {
        backgroundColor: '#f8f9fa',
        padding: 16,
        borderRadius: 8,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 16,
    },
    inputRow: {
        marginBottom: 12,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
        color: '#333',
    },
    textInput: {
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 6,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 16,
    },
    multilineInput: {
        minHeight: 80,
        textAlignVertical: 'top',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    backButton: {
        backgroundColor: '#6c757d',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 6,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '500',
    },
    confirmButton: {
        backgroundColor: '#28a745',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 6,
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});