import { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ActivityIndicator,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Send, RotateCcw } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AnalysisScreen() {
    const { imageData } = useLocalSearchParams<{ imageData: string }>();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    
    useEffect(() => {
        if (imageData) {
            analyzeImage();
        } else {
            setError('Nenhuma imagem fornecida para análise.');
        }
    }, []); 

    const analyzeImage = async () => {
        if (!imageData) {
            setError('Imagem não encontrada para análise.');
            return;
        }

        if (error && !isAnalyzing) {
            setError(null);
        }

        setIsAnalyzing(true);

        await new Promise(resolve => setTimeout(resolve, 2000));

        const fakeAnalysisResult = `## ✅ ANÁLISE CONCLUÍDA
- **Nome da Planta (Estimativa):** Pothos (Epipremnum aureum)
- **Estado Geral:** Estresse Leve

## 🚫 TIPO DE PROBLEMA
- **Principal Problema Identificado:** Deficiência de Nitrogênio
- **Descrição Rápida:** As folhas apresentam amarelamento progressivo devido à falta de nutrientes essenciais no solo.

## 📋 CARACTERÍSTICAS
- Folhas inferiores amarelando progressivamente, especialmente nas bordas.
- Crescimento lento com hastes mais finas que o normal.
- Coloração verde pálida generalizada nas folhas mais novas.

## 💚 CUIDADOS IMEDIATOS (Ações Simples)
- **Fertilização:** Aplique um fertilizante balanceado NPK 10-10-10 diluído a cada 15 dias.
- **Rega:** Mantenha o solo levemente úmido, regando quando os 2-3 cm superiores estiverem secos.
- **Luz:** Posicione a planta em local com luz indireta brilhante, evitando sol direto.
- **Poda:** Remova as folhas mais amareladas para estimular crescimento saudável.
- **Solo:** Considere trocar o substrato por um mais rico em matéria orgânica nos próximos 30 dias.`;

        setIsAnalyzing(false);

        const timestamp = Date.now();
        const analysis = {
            id: timestamp.toString(),
            imageData,
            result: fakeAnalysisResult,
            timestamp: timestamp,
            isFavorite: false,
        };

        const existingAnalyses = await AsyncStorage.getItem('plant_analyses');
        const analyses = existingAnalyses ? JSON.parse(existingAnalyses) : [];
        analyses.unshift(analysis);
        await AsyncStorage.setItem('plant_analyses', JSON.stringify(analyses));

        router.replace({
            pathname: '/result',
            params: {
                imageData,
                result: fakeAnalysisResult,
                timestamp: analysis.timestamp.toString(),
            },
        });
    };

    const retakePhoto = () => {
        router.back();
    };
    
    // Componente de carregamento/erro simplificado
    const AnalysisStatus = () => (
        <View style={styles.instructionsContainer}>
            <Text style={styles.instructionsTitle}>
                {isAnalyzing ? 'Processando...' : (error ? 'Erro Encontrado' : 'Análise Pendente')}
            </Text>
            <Text style={styles.instructionsText}>
                {isAnalyzing
                    ? 'Nossa IA está examinando a imagem e identificando possíveis problemas ou condições da planta. Aguarde um momento...'
                    : (error 
                        ? 'Ocorreu um erro. Verifique a mensagem acima ou tente novamente.'
                        : 'Toque em "Analisar" para começar o diagnóstico com a IA. Recomendamos que a foto esteja nítida.'
                    )
                }
            </Text>
            {isAnalyzing && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#22c55e" />
                    <Text style={styles.loadingText}>Aguardando resposta do servidor...</Text>
                </View>
            )}
        </View>
    );


    if (!imageData) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.errorFeedbackContainer}>
                    <Text style={styles.errorText}>Erro: Imagem não encontrada</Text>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <Text style={styles.backButtonText}>Voltar</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Análise da Planta</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.imageContainer}>
                    <Image source={{ uri: `data:image/jpeg;base64,${imageData}` }} style={styles.image} />
                </View>

                {error && (
                    <View style={styles.errorFeedbackContainer}>
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                )}

                <AnalysisStatus />
                
            </ScrollView>

            <View style={styles.bottomActions}>
                <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={retakePhoto}
                    disabled={isAnalyzing}
                >
                    <RotateCcw size={20} color="#6b7280" />
                    <Text style={styles.secondaryButtonText}>Nova Foto</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.primaryButton, isAnalyzing && styles.primaryButtonDisabled]}
                    onPress={analyzeImage}
                    disabled={isAnalyzing}
                >
                    {isAnalyzing ? (
                        <ActivityIndicator color="#ffffff" />
                    ) : (
                        <>
                            <Send size={20} color="#ffffff" />
                            <Text style={styles.primaryButtonText}>Analisar</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#1f2937',
    },
    content: {
        padding: 24,
    },
    imageContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    image: {
        width: 300,
        height: 300,
        borderRadius: 20,
        backgroundColor: '#e5e7eb',
        borderColor: '#d1d5db',
        borderWidth: 1,
    },
    instructionsContainer: {
        backgroundColor: '#e0f2f1', 
        padding: 24,
        borderRadius: 16,
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    instructionsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#065f46', 
        marginBottom: 8,
        textAlign: 'center',
    },
    instructionsText: {
        fontSize: 16,
        color: '#374151',
        lineHeight: 24,
        textAlign: 'center',
    },
    loadingContainer: {
        alignItems: 'center',
        padding: 16,
    },
    loadingText: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 12,
    },
    errorFeedbackContainer: {
        backgroundColor: '#fef2f2',
        padding: 16,
        borderRadius: 12,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#fecaca',
    },
    errorText: {
        fontSize: 16,
        color: '#dc2626',
        textAlign: 'center',
        lineHeight: 24,
    },
    bottomActions: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
        gap: 16,
    },
    secondaryButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
        gap: 8,
    },
    secondaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#6b7280',
    },
    primaryButton: {
        flex: 2,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        backgroundColor: '#22c55e',
        gap: 8,
    },
    primaryButtonDisabled: {
        backgroundColor: '#9ca3af',
    },
    primaryButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
    },
});