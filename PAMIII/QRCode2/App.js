// Importa bibliotecas necessárias
import React, { useState, useEffect } from "react";
import { Text, View, StyleSheet, Button, TextInput, Share, ScrollView, Image} from "react-native";
import { CameraView, Camera } from "expo-camera";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function App() {
  // Estados da aplicação
  const [temPermissao, setTemPermissao] = useState(null);
  const [digitalizado, setDigitalizado] = useState(false);
  const [dados, setDados] = useState(null);
  const [descricao, setDescricao] = useState("");

  // Executa ao iniciar o app para pedir permissão da câmera
  useEffect(() => {
    const obterPermissaoDaCamera = async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setTemPermissao(status === "granted");
    };

    obterPermissaoDaCamera();
  }, []);

  // Função chamada quando um QR Code é lido
  const lidarComCodigoDigitalizado = ({ type, data }) => {
    try {
      const jsonData = JSON.parse(data);
      setDados(jsonData);
      setDigitalizado(true);
    } catch (error) {
      alert("O QR Code não contém um JSON válido.");
    }
  };

  // Função para compartilhar os dados lidos + descrição
  const compartilhar = async () => {
    if (!dados) return;

    const patrimonio = Object.keys(dados)[0];
    const equipamento = dados[patrimonio];

    const mensagem = `
Ficha Técnica - Patrimônio ${patrimonio}

Nome: ${equipamento.nome}
Serial: ${equipamento.serial}
MAC: ${equipamento.mac}
Local: ${equipamento.local}
Processador: ${equipamento.processador}
Memória: ${equipamento.memoria}
Armazenamento: ${equipamento.armazenamento}
Tipo: ${equipamento.tipo}

Defeito/Necessidade: ${descricao}
    `;

    await Share.share({ message: mensagem });
  };

  // Caso ainda não tenha resposta da permissão
  if (temPermissao === null) {
    return <Text>Solicitando permissão para usar a câmera</Text>;
  }

  // Caso o usuário negue a permissão
  if (temPermissao === false) {
    return <Text>Sem acesso à câmera</Text>;
  }

  return (
    <View style={styles.container}>
      {!digitalizado ? (
        <>
          <CameraView
            onBarcodeScanned={
              digitalizado ? undefined : lidarComCodigoDigitalizado
            }
            barcodeScannerSettings={{
              barcodeTypes: ["qr"],
            }}
            style={StyleSheet.absoluteFillObject}
          />

          <MaterialCommunityIcons
            name="qrcode-scan"
            size={100}
            color="orange"
            style={styles.icone}
          />

          <Text style={styles.titulo}>Leia o QR Code</Text>
          <Text style={styles.titulo}>PC para solicitar suporte.</Text>
        </>
      ) : (
        <ScrollView contentContainerStyle={styles.ficha}>
          {dados &&
            Object.entries(dados).map(([patrimonio, equipamento]) => (
              <View key={patrimonio}>
                <Text style={styles.fichaTitulo}>
                  Ficha Técnica - Patrimônio {patrimonio}
                </Text>
                <Text>Nome: {equipamento.nome}</Text>
                <Text>Serial: {equipamento.serial}</Text>
                <Text>MAC: {equipamento.mac}</Text>
                <Text>Local: {equipamento.local}</Text>
                <Text>Processador: {equipamento.processador}</Text>
                <Text>Memória: {equipamento.memoria}</Text>
                <Text>Armazenamento: {equipamento.armazenamento}</Text>
                <Text>Tipo: {equipamento.tipo}</Text>
              </View>
            ))}

          <TextInput
            style={[styles.input, { height: 120, textAlignVertical: "top" }]}
            placeholder="Descreva o defeito ou necessidade"
            value={descricao}
            onChangeText={setDescricao}
            multiline={true}
            numberOfLines={6}
            scrollEnabled={true}
          />

          <Button
            color="orange"
            title="Enviar e Compartilhar"
            onPress={compartilhar}
          />

          <View style={styles.segBotao}>
            <Button
              color="orange"
              title="Digitalizar novamente"
              onPress={() => {
                setDigitalizado(false);
                setDados(null);
                setDescricao("");
              }}
            />
          </View>

          <Image
            source={require("./assets/tecnico.png")}
            style={styles.img}
          />
        </ScrollView>
      )}
    </View>
  );
}

// Estilos da aplicação
const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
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
  ficha: {
    padding: 20,
    alignItems: "flex-start",
  },
  fichaTitulo: {
    fontSize: 20,
    fontWeight: "bold",
    paddingTop: 100,
    marginBottom: 10,
    color: "orange",
  },
  input: {
    borderWidth: 1,
    borderColor: "gray",
    padding: 10,
    marginVertical: 15,
    width: "100%",
    borderRadius: 5,
  },
  segBotao: {
    marginTop: 15,
  },
  img: {
    width: "95%",
    height: 300,
    resizeMode: "contain",
    marginLeft: "auto",
    marginRight: "auto",
    marginTop: 20,
  },
});