import React from 'react';
import { Text, TextProps, StyleSheet } from 'react-native';

type ThemedTextProps = TextProps & {
    type?: 'title' | 'link' | 'body';
};

export const ThemedText = ({ type = 'body', style, ...props }: ThemedTextProps) => {
    // Verificar el tipo para asegurar que es uno de los valores permitidos
    let textStyle = styles.body;
    if (type === 'title') textStyle = styles.title;
    else if (type === 'link') textStyle = styles.link;
    // Si el tipo es desconocido, usamos un estilo por defecto (body)
    else console.warn(`Tipo de texto no válido: ${type}`);

    return <Text style={[textStyle, style]} {...props} />;
};

const styles = StyleSheet.create({
    title: { fontSize: 24, fontWeight: '700', color: '#121a26' },
    link: { fontSize: 16, color: '#2a9d8f', textDecorationLine: 'underline' },
    body: { fontSize: 14, color: '#555' },
});
