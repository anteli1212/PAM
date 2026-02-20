import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useState, useRef } from 'react';
import { Button, StyleSheet, Text, TouchableOpacity, View, Image } from 'react-native';
import { Entypo } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';

export default function App() {
  const [facing, setFacing] = useState<CameraType>('back'); // estado da câmera
  const [permission, requestPermission] = useCameraPermissions(); // permissões
  const cameraRef = useRef<CameraView | null>(null); // referência da câmera
  const [foto, setFoto] = useState<string | null>(null); // estado da foto

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Precisamos da sua permissão para mostrar a câmera</Text>
        <Button onPress={requestPermission} title="Conceder permissão" />
      </View>
    );
  }

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  function trocarCamera() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  async function tirarFoto() {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setFoto(photo.uri);
    }
  }

  async function compartilharFoto() {
    if (!foto) {
      alert('Tire uma foto antes de compartilhar');
      return;
    }

    if (!(await Sharing.isAvailableAsync())) {
      alert('Ops, o compartilhamento não está disponível na sua plataforma!');
      return;
    }

    await Sharing.shareAsync(foto);
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={trocarCamera}>
            <Entypo name="cw" size={24} color="white" />
            <Text style={styles.text}>Alternar Câmera</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPress={tirarFoto}>
            <Entypo name="camera" size={24} color="white" />
            <Text style={styles.text}>Tirar Foto</Text>
          </TouchableOpacity>
        </View>
      </CameraView>

      {foto && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: foto }} style={styles.fotoView} />
          <TouchableOpacity style={styles.shareButton} onPress={compartilharFoto}>
            <Entypo name="share" size={24} color="white" />
            <Text style={styles.shareText}>Compartilhar Foto</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 64,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'transparent',
    width: '100%',
    paddingHorizontal: 32,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  text: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 5,
  },
  previewContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  fotoView: {
    width: 200,
    height: 200,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#ff6347',
    marginLeft: 10,
    borderRadius: 5,
  },
  shareText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 5,
  },
});