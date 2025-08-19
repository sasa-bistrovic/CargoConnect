import { Stack } from "expo-router";

export default function AppLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="profile" 
        options={{ 
          title: "Profile",
          headerStyle: {
            backgroundColor: "#4285F4",
          },
          headerTintColor: "#fff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
        }} 
      />
    </Stack>
  );
}