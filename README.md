# PrintChat React Native App

A React Native app with a custom bottom tab navigation featuring a floating center button.

## Features

- **Custom Bottom Tab Navigation**: Features a unique design with a circular cutout and floating center button
- **Floating Print Button**: The center print button floats above the bottom navigation bar
- **Shadow Effects**: Implements shadow-lg equivalent styling for depth
- **Five Navigation Options**:
  - Folder: File management and organization
  - Blog: Content and articles
  - Print: Print functionality (floating center button)
  - Chats: Messaging and communication
  - Profile: User settings and preferences

## Navigation Structure

The app uses a custom bottom tab navigator with the following layout:

```
[Folder] [Blog]     [Print]     [Chats] [Profile]
                    [Floating]
                    [Button]
```

### Design Features

- **Background Color**: `#e5e5e5` (light gray)
- **Shadow**: Tailwind shadow-lg equivalent
- **Floating Button**: White circular button with blue accent when active
- **Circular Cutout**: Creates space for the floating center button
- **Responsive**: Adapts to different screen sizes

## Screens

- `FoldersScreen`: File and folder management
- `InkIn`: InkIn content display
- `PrintScreen`: Print functionality
- `InkOut`: InkOut content display
- `ProfileScreen`: User profile and settings

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npx expo start
   ```

3. Run on your preferred platform:
   - iOS: `npm run ios`
   - Android: `npm run android`
   - Web: `npm run web`

## Dependencies

- React Navigation (Bottom Tabs, Stack)
- Expo Vector Icons
- React Query
- React Native Safe Area Context
- Expo Document Picker

## Custom Components

- `CustomBottomTabNavigator`: Main navigation component with floating button
- Custom tab bar with circular cutout design
- Floating center button with active state styling 