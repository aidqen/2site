import { colors } from '@/constants/styles';
import { getStorageDownloadUrl } from '@/services/lesson.service';
import { uploadImageToStorage } from '@/services/storage.service';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, TouchableOpacity, View } from 'react-native';

interface VideoUploaderProps {
    onPress?: () => void;
    label: string;
    type: 'mainImg' | 'video';
    fileUrl: string;
    onFileUploaded?: (path: string) => void;
}

/**
 * Reusable video upload component for forms
 */
export const MainFileUploader: React.FC<VideoUploaderProps> = ({
    onPress,
    type,
    fileUrl,
    onFileUploaded,
}) => {
    const [status, requestPermission] = ImagePicker.useMediaLibraryPermissions();
    
    const [uri, setUri] = useState<string>('');
    const [isUploading, setIsUploading] = useState(false);
    const [hasFile, setHasFile] = useState(false);
    const [fileName, setFileName] = useState<string>('');
    
    useEffect(() => {
        if (fileUrl) {
            console.log('FileUrl received:', fileUrl);
            setHasFile(true);
            // Extract filename from path (e.g., "videos/abc_123.mp4" -> "abc_123.mp4")
            const name = fileUrl.split('/').pop() || fileUrl;
            setFileName(name);
            
            // Only fetch download URL for images to display them
            if (type === 'mainImg') {
                getStorageDownloadUrl(fileUrl)
                    .then(url => {
                        console.log('Download URL:', url);
                        setUri(url);
                    })
                    .catch(console.error);
            }
        } else {
            setHasFile(false);
            setUri('');
            setFileName('');
        }
    }, [fileUrl, type])

    const pickFromGallery = async () => {
        await requestPermission();
        let result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: type === 'video' ? ImagePicker.MediaTypeOptions.Videos : ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [11, 7],
          quality: 1,
        });
    
        if (!result.canceled) {
          const selectedUri = result.assets[0].uri;
          setUri(selectedUri);
          
          try {
            setIsUploading(true);
            const folder = type === 'video' ? 'videos' : 'images';
            const uploadResult = await uploadImageToStorage(selectedUri, folder);
            
            if (uploadResult.status === 'success' && uploadResult.imagePath) {
              console.log('Upload successful:', uploadResult.imagePath);
              setHasFile(true);
              // Extract and set filename
              const name = uploadResult.imagePath.split('/').pop() || uploadResult.imagePath;
              setFileName(name);
              
              if (onFileUploaded) {
                onFileUploaded(uploadResult.imagePath);
              }
            }
          } catch (error) {
            console.error('Error uploading file:', error);
          } finally {
            setIsUploading(false);
          }
        }
      };
    
    return (
        <TouchableOpacity
            className="mb-4 h-[146px] relative border rounded-lg items-center justify-center"
            style={{ borderColor: colors.primaryDarker }}
            onPress={pickFromGallery}
        >
            {type === 'mainImg' && hasFile && uri && (
                <Image source={{uri}} className="w-full h-full rounded-lg" resizeMode="cover"/>
            )}
            {type === 'video' && hasFile && (
                <View className="w-full h-full rounded-lg relative bg-gray-100 items-center justify-center px-4">
                    <Ionicons name="videocam" size={48} color={colors.primaryDarker} />
                    <Text 
                        className="text-center text-xs mt-3 font-medium"
                        style={{ color: colors.primaryDarker }}
                        numberOfLines={2}
                        ellipsizeMode="middle"
                    >
                        {fileName}
                    </Text>
                    <Text 
                        className="text-center text-[10px] mt-1"
                        style={{ color: '#6A707C' }}
                    >
                        סרטון נבחר
                    </Text>
                </View>
            )}
            {isUploading ? (
                <ActivityIndicator size="large" color={colors.primaryDarker} />
            ) : !hasFile && (
                <TouchableOpacity
                    className="absolute w-[60px] h-[60px] rounded-lg flex-row items-center justify-center"
                    style={{ borderColor: colors.primaryDarker, backgroundColor: colors.primaryDarker }}
                    onPress={pickFromGallery}
                >
                    <Ionicons name="add" size={35} color={'white'} />
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
};
