// RF-35 a RF-38: hospedaje. Responsable: Carlos.
import { Stack } from 'expo-router';
import EnConstruccion from '../components/EnConstruccion';

export default function Hospedaje() {
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: 'Hospedaje' }} />
      <EnConstruccion titulo="Hospedaje" responsable="Carlos" requisitos="RF-35 a RF-38" />
    </>
  );
}
