// Dummy API functions for fetching dropdown options
// Replace these with real API calls later

export interface DropdownOption {
    label: string;
    value: string;
}

export const fetchSizeOptions = async (): Promise<DropdownOption[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Return dummy data - replace with real API call
    return [
        { label: 'A4 (210 x 297 mm)', value: 'A4' },
        { label: 'A3 (297 x 420 mm)', value: 'A3' },
        { label: 'A5 (148 x 210 mm)', value: 'A5' },
        { label: 'Letter (216 x 279 mm)', value: 'Letter' },
        { label: 'Legal (216 x 356 mm)', value: 'Legal' },
    ];
};

export const fetchTextureOptions = async (): Promise<DropdownOption[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Return dummy data - replace with real API call
    return [
        { label: 'Glossy', value: 'glossy' },
        { label: 'Matte', value: 'matte' },
        { label: 'Satin', value: 'satin' },
        { label: 'Textured', value: 'textured' },
        { label: 'Smooth', value: 'smooth' },
    ];
};

let sizeOptionsCache: DropdownOption[] | null = null;
let textureOptionsCache: DropdownOption[] | null = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
let lastFetchTime = 0;

export const fetchSizeOptionsWithCache = async (): Promise<DropdownOption[]> => {
    const now = Date.now();
    
    if (sizeOptionsCache && (now - lastFetchTime) < CACHE_DURATION) {
        return sizeOptionsCache;
    }
    
    const options = await fetchSizeOptions();
    sizeOptionsCache = options;
    lastFetchTime = now;
    
    return options;
};

export const fetchTextureOptionsWithCache = async (): Promise<DropdownOption[]> => {
    const now = Date.now();
    
    if (textureOptionsCache && (now - lastFetchTime) < CACHE_DURATION) {
        return textureOptionsCache;
    }
    
    const options = await fetchSizeOptions();
    textureOptionsCache = options;
    lastFetchTime = now;
    
    return options;
};