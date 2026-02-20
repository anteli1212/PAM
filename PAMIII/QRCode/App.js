import React, { useState, useEffect } from "react";
import {Text, View, StyleSheet, Button, Linking, ActivityIndicator} from "react-native";
import { CameraView, Camera } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function App() {

  // Estado para armazenar a permissão da câmera
  const [temPermissao, definirPermissao] = useState(null);

  // Estado para indicar se um código foi digitalizado
  const [foiDigitalizado, definirDigitalizado] = useState(false);

  // Estado para armazenar os dados do código digitalizado
  const [dadosCodigo, definirDadosCodigo] = useState(null);

  // Solicita permissão da câmera ao montar o componente
  useEffect(() => {
    const solicitarPermissaoCamera = async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        definirPermissao(status === "granted");
      } catch (erro) {
        console.error("Erro ao solicitar permissão da câmera:", erro);
        definirPermissao(false);
      }
    };

    solicitarPermissaoCamera();
  }, []);

  // Função chamada quando o QR Code é escaneado
  const aoDigitalizarCodigo = ({ type, data }) => {
    definirDigitalizado(true);
    definirDadosCodigo(data);
    alert(`Código do tipo ${type} com dados "${data}" foi digitalizado!`);
  };

  // Função para abrir o link contido no código
  const abrirLink = async () => {
    const podeAbrir = await Linking.canOpenURL(dadosCodigo);
    if (podeAbrir) {
      Linking.openURL(dadosCodigo);
    } else {
      alert("O dado escaneado não é um link válido.");
    }
  };

  // Enquanto aguarda a permissão
  if (temPermissao === null) {
    return (
      <View style={estilos.centralizado}>
        <ActivityIndicator size="large" color="orange" />
        <Text>Solicitando permissão para usar a câmera...</Text>
      </View>
    );
  }

  // Caso o usuário negue a permissão
  if (temPermissao === false) {
    return (
      <View style={estilos.centralizado}>
        <Text>
          Sem acesso à câmera. Verifique as permissões nas configurações do
          dispositivo.
        </Text>
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <CameraView
        onBarcodeScanned={foiDigitalizado ? undefined : aoDigitalizarCodigo}
        barcodeScannerSettings={{
          barcodeTypes: ["qr", "pdf417"],
        }}
        style={StyleSheet.absoluteFillObject}
      />

      <MaterialCommunityIcons
        name="qrcode-scan"
        size={100}
        color="orange"
        style={estilos.icone}
      />

      <Text style={estilos.titulo}>Leitor de QR Code</Text>

      {foiDigitalizado && (
        <>
          <Button
            color="orange"
            title="Toque para digitalizar novamente"
            onPress={() => definirDigitalizado(false)}
          />

          <View style={estilos.botaoSecundario}>
            <Button
              color="orange"
              title={`Abrir link: ${dadosCodigo}`}
              onPress={abrirLink}
            />
          </View>
        </>
      )}
    </View>
  );
}

// Estilos
const estilos = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  centralizado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  icone: {
    marginTop: 20,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    color: "darkorange",
  },
  botaoSecundario: {
    marginTop: 15,
  },
});