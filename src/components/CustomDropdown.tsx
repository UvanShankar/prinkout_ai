import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TouchableWithoutFeedback,
    Modal,
} from 'react-native';

interface DropdownOption {
    label: string;
    value: string;
}

interface CustomDropdownProps {
    options: DropdownOption[];
    selected: string | null;
    setSelected: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

export default function CustomDropdown({
    options,
    selected,
    setSelected,
    placeholder = 'Select Option',
    disabled = false
}: CustomDropdownProps) {
    const [showOptions, setShowOptions] = useState<boolean>(false);

    // Handle empty options
    if (!options || options.length === 0) {
        return (
            <View style={[styles.dropdown, styles.selectDropdown, styles.disabledDropdown]}>
                <Text style={styles.placeholderText}>No options available</Text>
                <Ionicons name="chevron-down" size={18} color="#ccc" />
            </View>
        );
    }

    return (
        <>
            <View style={styles.selectContainer}>
                <TouchableOpacity
                    style={[styles.dropdown, styles.selectDropdown, disabled && styles.disabledDropdown]}
                    onPress={() => !disabled && setShowOptions((prev) => !prev)}
                    accessible={true}
                    accessibilityLabel={`Dropdown, ${selected ? 'selected ' + options.find(option => option.value === selected)?.label : 'no selection'}`}
                    accessibilityRole="button"
                    disabled={disabled}
                >
                    <Text style={[styles.selectText, !selected && styles.placeholderText, disabled && styles.disabledText]}>
                        {selected ? options.find(option => option.value === selected)?.label : placeholder}
                    </Text>
                    <Ionicons
                        name={showOptions ? "chevron-up" : "chevron-down"}
                        size={18}
                        color={disabled ? "#ccc" : "#666"}
                    />
                </TouchableOpacity>
            </View>

            <Modal
                visible={showOptions && !disabled}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowOptions(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowOptions(false)}>
                    <View style={styles.modalBackdrop}>
                        <View style={styles.centeredModalContent}>
                            <View style={styles.modalOptionsContainer}>
                                {options.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.optionItem,
                                            selected === option.value && styles.selectedOption
                                        ]}
                                        onPress={() => {
                                            setSelected(option.value);
                                            setShowOptions(false);
                                        }}
                                        accessible={true}
                                        accessibilityLabel={`Select ${option.label}`}
                                        accessibilityRole="button"
                                    >
                                        <Text style={[
                                            styles.optionText,
                                            selected === option.value && styles.selectedOptionText
                                        ]}>
                                            {option.label}
                                        </Text>
                                        {selected === option.value && (
                                            <Ionicons name="checkmark" size={16} color="#000" />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </>
    )
}

const styles = StyleSheet.create({
    dropdown: {
        backgroundColor: '#e5e5e5',
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
    },
    selectContainer: {
        position: 'relative',
    },
    selectDropdown: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    selectText: {
        fontSize: 16,
        color: '#000',
        flex: 1,
    },
    placeholderText: {
        color: '#999',
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.1)',
    },
    centeredModalContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    modalOptionsContainer: {
        backgroundColor: '#fff',
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 10,
        borderWidth: 1,
        borderColor: '#e0e0e0',
        maxHeight: 300,
        minWidth: 200,
        maxWidth: '90%',
        width: "100%"
    },
    optionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    selectedOption: {
        backgroundColor: '#f8f8f8',
    },
    optionText: {
        fontSize: 16,
        color: '#333',
        flex: 1,
    },
    selectedOptionText: {
        fontWeight: '600',
        color: '#000',
    },
    disabledDropdown: {
        opacity: 0.6,
    },
    disabledText: {
        color: '#ccc',
    },
});
