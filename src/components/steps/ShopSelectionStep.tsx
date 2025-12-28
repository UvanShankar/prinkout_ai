import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert
} from 'react-native';
import { useQuickPrint } from '../../context/QuickPrintContext';
import { Shop } from '../../types/quickPrint.types';
import { ShopService } from '../../services/shopService';
import { ErrorDisplay } from '../ErrorDisplay';

export default function ShopSelectionStep() {
  const {
    state,
    setCurrentStep,
    setSelectedShop,
    updateOrderData,
    setShopFilter,
    setLoading,
    setShops,
    setSearchPerformed,
    clearShops,
    handleApiError,
    handleNetworkError,
    handleValidationError,
    clearErrors,
    validateAndProceed,
    showFeedback
  } = useQuickPrint();

  const [pincode, setPincode] = useState('');

  const handleFilterChange = (filter: 'nearby' | 'pincode') => {
    setShopFilter(filter);
    clearShops();
    setPincode('');
    clearErrors(); // Clear any previous errors
  };

  const handlePincodeSearch = async () => {
    if (!pincode.trim()) {
      handleValidationError('Please enter a valid pincode', 'pincode', 'shop_selection');
      return;
    }

    if (pincode.length !== 6 || !/^\d+$/.test(pincode)) {
      handleValidationError('Please enter a valid 6-digit pincode', 'pincode', 'shop_selection');
      return;
    }

    setLoading(true, `Searching shops for pincode ${pincode}...`);
    clearErrors();

    try {
      const response = await ShopService.getShopsByPincode(pincode);

      if (response.success && response.data) {
        setShops(response.data);
        setSearchPerformed(true);

        // Show success message if shops found
        if (response.data.length > 0) {
          showFeedback('success', `Found ${response.data.length} shop${response.data.length !== 1 ? 's' : ''} for pincode ${pincode}`);
        } else {
          handleValidationError('No shops found for this pincode. Please try a different pincode.', 'pincode', 'shop_selection');
        }
      } else {
        // Handle API error
        handleApiError(response.error, 'shop_selection');
        clearShops();
        setSearchPerformed(true);
      }
    } catch (error) {
      console.error('Error fetching shops by pincode:', error);
      handleNetworkError(error, 'shop_selection');
      clearShops();
      setSearchPerformed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleNearbySearch = async () => {
    setLoading(true, 'Finding nearby shops...');
    clearErrors();

    try {
      // Check if user location is available in context
      if (state.userLocation) {
        const response = await ShopService.getNearbyShops(state.userLocation);

        if (response.success && response.data) {
          setShops(response.data);
          setSearchPerformed(true);

          // Show success message if shops found
          if (response.data.length > 0) {
            showFeedback('success', `Found ${response.data.length} nearby shop${response.data.length !== 1 ? 's' : ''}`);
          } else {
            handleValidationError('No shops found nearby. Please try increasing the search distance or use pincode search.', 'location', 'shop_selection');
          }
        } else {
          // Handle API error
          handleApiError(response.error, 'shop_selection');
          clearShops();
          setSearchPerformed(true);
        }
      } else {
        // For now, show error message about location not available
        // In future implementation, this would trigger location permission request
        handleValidationError('Location services not available. Please use pincode search or enable location services.', 'location', 'shop_selection');
        clearShops();
        setSearchPerformed(true);
      }
    } catch (error) {
      console.error('Error fetching nearby shops:', error);
      handleNetworkError(error, 'shop_selection');
      clearShops();
      setSearchPerformed(true);
    } finally {
      setLoading(false);
    }
  };

  const handleShopSelect = (shop: Shop) => {
    // Check if shop is currently open based on working days and hours
    const currentTime = new Date();
    const currentDay = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    const isWorkingDay = shop.workingDays.includes(currentDay);
    const isWithinHours = currentTimeString >= shop.openingTime && currentTimeString <= shop.closingTime;

    // if (!isWorkingDay || !isWithinHours) {
    //   Alert.alert('Shop Closed', 'This shop is currently closed. Please select another shop or check back during working hours.');
    //   return;
    // }

    setSelectedShop(shop);
    
    // Also update the orderData with the selected shop ID
    updateOrderData({
      shopId: shop.shopId
    });
    
    showFeedback('success', `Selected ${shop.shopName}`);

    // Use validateAndProceed to ensure shop selection is valid
    validateAndProceed('shop_details');
  };

  const renderShopCard = (shop: Shop) => {
    // Check if shop is currently open
    const currentTime = new Date();
    const currentDay = currentTime.toLocaleDateString('en-US', { weekday: 'long' });
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    const currentTimeString = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

    const isWorkingDay = shop.workingDays.includes(currentDay);
    const isWithinHours = currentTimeString >= shop.openingTime && currentTimeString <= shop.closingTime;
    const isOpen = isWorkingDay && isWithinHours;
    // const isDisabled = !isOpen;
    const isDisabled = false;

    return (
      <TouchableOpacity
        key={shop.shopId}
        style={[styles.shopCard, isDisabled && styles.shopCardDisabled]}
        onPress={() => handleShopSelect(shop)}
        disabled={isDisabled}
      >
        <View style={styles.shopHeader}>
          <View style={styles.shopInfo}>
            <Text style={[styles.shopName, isDisabled && styles.disabledText]}>
              {shop.shopName}
            </Text>
            <Text style={[styles.shopAddress, isDisabled && styles.disabledText]}>
              {shop.address}, {shop.area}
            </Text>
            <Text style={[styles.shopCity, isDisabled && styles.disabledText]}>
              {shop.city} - {shop.pincode}
            </Text>
          </View>
          <View style={styles.shopMeta}>
            {shop.distance && (
              <Text style={[styles.shopDistance, isDisabled && styles.disabledText]}>
                {shop.distance}
              </Text>
            )}
            <View style={[
              styles.statusBadge,
              isOpen ? styles.statusOpen : styles.statusClosed
            ]}>
              <Text style={[
                styles.statusText,
                isOpen ? styles.statusTextOpen : styles.statusTextClosed
              ]}>
                {isOpen ? 'Open' : 'Closed'}
              </Text>
            </View>
          </View>
        </View>

        {/* Availability Icons */}
        <View style={styles.availabilityContainer}>
          <View style={styles.availabilityItem}>
            <View style={[styles.availabilityIcon, shop.isDeliveryAvailable ? styles.availableIcon : styles.unavailableIcon]}>
              <Text style={[styles.iconText, shop.isDeliveryAvailable ? styles.availableText : styles.unavailableText]}>
                🚚
              </Text>
            </View>
            <Text style={[styles.availabilityLabel, isDisabled && styles.disabledText]}>
              Delivery
            </Text>
          </View>

          <View style={styles.availabilityItem}>
            <View style={[styles.availabilityIcon, shop.isPickupAvailable ? styles.availableIcon : styles.unavailableIcon]}>
              <Text style={[styles.iconText, shop.isPickupAvailable ? styles.availableText : styles.unavailableText]}>
                🏪
              </Text>
            </View>
            <Text style={[styles.availabilityLabel, isDisabled && styles.disabledText]}>
              Pickup
            </Text>
          </View>

          <View style={styles.availabilityItem}>
            <View style={[styles.availabilityIcon, shop.isOnlineEnabled ? styles.availableIcon : styles.unavailableIcon]}>
              <Text style={[styles.iconText, shop.isOnlineEnabled ? styles.availableText : styles.unavailableText]}>
                💻
              </Text>
            </View>
            <Text style={[styles.availabilityLabel, isDisabled && styles.disabledText]}>
              Online
            </Text>
          </View>
        </View>

        {/* Shop Hours */}
        <View style={styles.shopHours}>
          <Text style={[styles.hoursText, isDisabled && styles.disabledText]}>
            {shop.openingTime} - {shop.closingTime}
          </Text>
          {shop.isVerified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓ Verified</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Print Shop</Text>

      {/* Filter Toggle */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            state.shopFilter === 'pincode' && styles.filterButtonActive
          ]}
          onPress={() => handleFilterChange('pincode')}
        >
          <Text style={[
            styles.filterButtonText,
            state.shopFilter === 'pincode' && styles.filterButtonTextActive
          ]}>
            By Pincode
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            state.shopFilter === 'nearby' && styles.filterButtonActive
          ]}
          onPress={() => handleFilterChange('nearby')}
        >
          <Text style={[
            styles.filterButtonText,
            state.shopFilter === 'nearby' && styles.filterButtonTextActive
          ]}>
            Nearby
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Interface */}
      {state.shopFilter === 'pincode' ? (
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.pincodeInput}
            placeholder="Enter 6-digit pincode"
            value={pincode}
            onChangeText={setPincode}
            keyboardType="numeric"
            maxLength={6}
          />
          <TouchableOpacity
            style={[styles.searchButton, state.loading && styles.searchButtonDisabled]}
            onPress={handlePincodeSearch}
            disabled={state.loading}
          >
            {state.loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.searchButtonText}>Search</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.searchContainer}>
          <TouchableOpacity
            style={[styles.nearbyButton, state.loading && styles.searchButtonDisabled]}
            onPress={handleNearbySearch}
            disabled={state.loading}
          >
            {state.loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.nearbyButtonText}>Find Nearby Shops</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Error Display */}
      <ErrorDisplay
        onRetry={() => {
          if (state.shopFilter === 'pincode' && pincode.trim()) {
            handlePincodeSearch();
          } else if (state.shopFilter === 'nearby') {
            handleNearbySearch();
          }
        }}
        showRetryButton={true}
      />

      {/* Shop List */}
      <ScrollView style={styles.shopList} showsVerticalScrollIndicator={false}>
        {state.loading && !state.searchPerformed && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#000" />
            <Text style={styles.loadingText}>
              {state.shopFilter === 'pincode'
                ? `Searching shops for pincode ${pincode}...`
                : 'Finding nearby shops...'}
            </Text>
          </View>
        )}

        {!state.loading && state.searchPerformed && state.shops.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No shops found in this area</Text>
            <Text style={styles.emptySubtext}>Try searching with a different pincode or location</Text>
          </View>
        )}

        {state.shops.length > 0 && (
          <View style={styles.shopsContainer}>
            <Text style={styles.resultsText}>
              Found {state.shops.length} shop{state.shops.length !== 1 ? 's' : ''}
            </Text>
            {state.shops.map(renderShopCard)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 4,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#000',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  searchContainer: {
    marginBottom: 20,
  },
  pincodeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  searchButton: {
    backgroundColor: '#000',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  nearbyButton: {
    backgroundColor: '#000',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  nearbyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  shopList: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  shopsContainer: {
    paddingBottom: 20,
  },
  resultsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  shopCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  shopCardDisabled: {
    backgroundColor: '#f5f5f5',
    opacity: 0.6,
  },
  shopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  shopInfo: {
    flex: 1,
    marginRight: 12,
  },
  shopName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  shopAddress: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 2,
  },
  shopCity: {
    fontSize: 12,
    color: '#888',
    lineHeight: 16,
  },
  shopMeta: {
    alignItems: 'flex-end',
  },
  shopDistance: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  disabledText: {
    color: '#999',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  statusOpen: {
    backgroundColor: '#e8f5e8',
  },
  statusBusy: {
    backgroundColor: '#fff3cd',
  },
  statusClosed: {
    backgroundColor: '#f8d7da',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusTextOpen: {
    color: '#2e7d32',
  },
  statusTextBusy: {
    color: '#f57c00',
  },
  statusTextClosed: {
    color: '#c62828',
  },
  availabilityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  availabilityItem: {
    alignItems: 'center',
    flex: 1,
  },
  availabilityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  availableIcon: {
    backgroundColor: '#e8f5e8',
  },
  unavailableIcon: {
    backgroundColor: '#f5f5f5',
  },
  iconText: {
    fontSize: 16,
  },
  availableText: {
    opacity: 1,
  },
  unavailableText: {
    opacity: 0.4,
  },
  availabilityLabel: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
  shopHours: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  hoursText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  verifiedBadge: {
    backgroundColor: '#e8f5e8',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  verifiedText: {
    fontSize: 10,
    color: '#2e7d32',
    fontWeight: '600',
  },
});