// app/index.tsx
import { Redirect } from 'expo-router';

export default function Index() {
    // Redirige directamente a login
    return <Redirect href="/login" />;
}
