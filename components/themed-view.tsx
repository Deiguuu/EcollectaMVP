import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';

type ThemedViewProps = ViewProps & {
    backgroundColor?: string;
};

export const ThemedView = ({ backgroundColor = '#fff', style, ...props }: ThemedViewProps) => {
    return <View style={[{ backgroundColor }, style]} {...props} />;
};
