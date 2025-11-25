import { EditButton } from "@/components/EditButton";
import { colors } from "@/constants/styles";
import { useUser } from "@/hooks/useUser";
import { fetchLessonById, getStorageDownloadUrl } from "@/services/lesson.service";
import { addLessonToFavorites, removeLessonFromFavorites } from "@/services/user.service";
import { FavoriteLesson, Lesson } from "@/types";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Image, PermissionsAndroid, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import GoogleCast, { CastButton, CastState, MediaStreamType, useCastState } from "react-native-google-cast";
import Orientation from 'react-native-orientation-locker';
import Video, { VideoRef } from "react-native-video";
import { useSelector } from "react-redux";

import {
    useCastSession,
    useRemoteMediaClient
} from 'react-native-google-cast';

export default function LessonPage() {
    const router = useRouter()
    const client = useRemoteMediaClient();
    const session = useCastSession()
    const castState = useCastState()
    console.log("🚀 ~ LessonPage ~ client:", client)

    const { lessonId } = useLocalSearchParams();
    const videoRef = useRef<VideoRef>(null)

    const { user, refreshUserData } = useUser()
    const category = useSelector((state: any) => state.selectedCategory)
    const categoryLessons = useSelector((state: any) => state.categoryLessons)
    console.log("🚀 ~ file: [lessonId].tsx:25 ~ categoryLessons:", categoryLessons)
    const [lesson, setLesson] = useState<Lesson | null>(null)
    const [nextBtnEnabled, setNextBtnEnabled] = useState(false)
    const [mediaState, setMediaState] = useState({
        videoUri: '',
        imageUri: '',
        isPaused: true,
        initialPlay: false,
        loading: true
    });
    const [index, setIndex] = useState(0)
    const [isFavorite, setIsFavorite] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        play()
    }, [client])

    // Proactively initialize discovery and observe cast state changes
    useEffect(() => {
        let sub: { remove: () => void } | undefined;
        (async () => {
            try {
                const currentState = await GoogleCast.getCastState?.();
                console.log('CAST getCastState:', currentState);
            } catch (e) {
                console.log('CAST getCastState error:', e);
            }
            try {
                const maybeSub = GoogleCast.onCastStateChanged?.((state) => {
                    console.log('CAST onCastStateChanged:', state);
                });
                if (maybeSub && typeof (maybeSub as any).remove === 'function') {
                    sub = maybeSub as any;
                }
            } catch (e) {
                console.log('CAST onCastStateChanged error:', e);
            }
        })();
        return () => {
            try {
                sub?.remove();
            } catch {}
        };
    }, []);

    const play = async () => {
        if (castState === CastState.CONNECTED && client && lesson && lesson.videoUrl) {
          await client.loadMedia({
            mediaInfo: {
              contentUrl: lesson.videoUrl,
              contentType: 'video/mp4',
            //   metadata: { title: 'My Video' },
            },
            autoplay: true,
          })
        }
      }
    

    // Enable Next when the current lesson isn't the last in the loaded list
    useEffect(() => {
        const currentId = Array.isArray(lessonId) ? lessonId[0] : (lessonId as string | undefined);
        const isArray = Array.isArray(categoryLessons);
        console.log('NEXT_DEBUG currentId:', currentId);
        console.log('NEXT_DEBUG isArray:', isArray);
        console.log('NEXT_DEBUG length:', isArray ? categoryLessons.length : 'n/a');
        if (!currentId || !isArray) {
            console.log('NEXT_DEBUG enabled -> false (missing currentId or lessons)');
            setNextBtnEnabled(false);
            return;
        }
        const ids = categoryLessons.map((l: Lesson) => l.id);
        const pos = categoryLessons.findIndex((l: Lesson) => l.id === currentId);
        const enabled = pos > -1 && pos < categoryLessons.length - 1;
        console.log('NEXT_DEBUG ids:', ids);
        console.log('NEXT_DEBUG pos:', pos);
        console.log('NEXT_DEBUG enabled ->', enabled);
        console.log('NEXT_DEBUG nextBtnEnabled state will be:', enabled);
        setNextBtnEnabled(enabled);
    }, [categoryLessons, lessonId])


    useFocusEffect(
        useCallback(() => {
            fetchLesson();
            isLessonFavorite();

            return () => { };
        }, [category, lessonId, categoryLessons, user])
    );



    useEffect(() => {
        if (lesson) {
            if (lesson.videoUrl) {
                getStorageDownloadUrl(lesson.videoUrl)
                    .then((url: string) => changeMediaState('videoUri', url))
                    .catch(console.error)
                    .finally(() => setLoading(false));
            } else {
                setLoading(false);
            }

            if (lesson.imgUrl) {
                getStorageDownloadUrl(lesson.imgUrl)
                    .then((url: string) => changeMediaState('imageUri', url))
                    .catch(console.error);
            }
        }
    }, [lesson]);


    function changeMediaState(key: string, value: boolean | string) {
        setMediaState(prev => ({ ...prev, [key]: value }));
    }

    const castToTV = async () => {
        try {
          console.log('CAST ▶️ pressed');
          console.log('CAST state:', castState);
          console.log('CAST session:', session);
          console.log('CAST client:', client);
          console.log('CAST lessonId:', lessonId);
          console.log('CAST lesson?.videoUrl:', lesson?.videoUrl);

          // Android: ensure discovery permissions
          if (Platform.OS === 'android') {
            try {
              if (Platform.Version >= 33) {
                const granted = await PermissionsAndroid.request(
                  // @ts-ignore - RN may not yet type this on older versions
                  (PermissionsAndroid as any).PERMISSIONS.NEARBY_WIFI_DEVICES
                );
                console.log('CAST permission NEARBY_WIFI_DEVICES:', granted);
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                  Alert.alert('Permission required', 'Nearby Wi‑Fi permission is needed to discover Cast devices.');
                  return;
                }
              } else {
                const granted = await PermissionsAndroid.request(
                  PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
                );
                console.log('CAST permission ACCESS_FINE_LOCATION:', granted);
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                  Alert.alert('Permission required', 'Location permission is needed to discover Cast devices.');
                  return;
                }
              }
            } catch (permErr) {
              console.warn('CAST permission error:', permErr);
            }
          }

          if (!lesson?.videoUrl) {
            console.warn('CAST abort: no lesson.videoUrl');
            Alert.alert('Error', 'Video URL is missing');
            return;
          }

          // Ensure connection or show device chooser
          if (!client) {
            console.log('CAST: no client, opening Cast dialog…');
            // If no devices are available, avoid popping an empty dialog
            const currentState = (await GoogleCast.getCastState?.()) ?? castState;
            if (currentState === CastState.NO_DEVICES_AVAILABLE) {
              Alert.alert(
                'No device found',
                'No Chromecast found. Ensure phone and Chromecast are on the same Wi‑Fi.'
              );
              return;
            }
            // On some devices, state may be null briefly; try showing dialog anyway
            const shown = await GoogleCast.showCastDialog();
            console.log('CAST dialog shown:', shown);
            if (!shown) {
              Alert.alert(
                'No device found',
                'No Chromecast found. Ensure phone and Chromecast are on the same Wi‑Fi.'
              );
            }
            return;
          }

          console.log('CAST: client available, preparing media info…');
          const videoUrl = mediaState.videoUri || await getStorageDownloadUrl(lesson.videoUrl);
          const imageUrl = mediaState.imageUri || (lesson.imgUrl ? await getStorageDownloadUrl(lesson.imgUrl) : undefined);
          console.log('CAST resolved videoUrl:', videoUrl);

          const mediaInfo = {
            contentUrl: videoUrl,
            contentType: 'video/mp4',
            streamType: MediaStreamType.BUFFERED,
            metadata: {
              type: 'generic',
              title: lesson?.name || 'Casting from RN App',
              subtitle: lesson?.description || 'Video',
              images: imageUrl ? [{ url: imageUrl }] : undefined,
            },
          } as const;

          console.log('CAST loading media with mediaInfo:', mediaInfo);
          const loadRes = await client.loadMedia({
            mediaInfo,
            autoplay: true,
          });
          console.log('CAST loadMedia result:', loadRes);
          Alert.alert('Success', 'Casting started on TV!');
        } catch (error) {
          console.error('CAST error:', error);
          Alert.alert('Error', 'Unable to cast video');
        }
      };

      

    // const castToTV = async () => {
    //     try {
    //         console.log("🚀 ~ castToTV ~ castState:", castState);
    //         console.log("🚀 ~ castToTV ~ session:", session);
    //         console.log("🚀 ~ castToTV ~ client:", client);
            
    //         // Check if already connected
    //         if (session && client && lesson?.videoUrl) {
    //             // Already connected, just load the media
    //             try {
    //                 const videoUrl = await getStorageDownloadUrl(lesson.videoUrl);
    //                 await client.loadMedia({
    //                     mediaInfo: {
    //                         contentUrl: videoUrl,
    //                         contentType: 'video/mp4',
    //                     },
    //                     autoplay: true,
    //                 });
    //                 Alert.alert('הצלחה', 'הסרטון מוקרן כעת על הטלוויזיה');
    //             } catch (error) {
    //                 console.error("Error loading media:", error);
    //                 Alert.alert('שגיאה', 'שגיאה בטעינת הסרטון להקרנה');
    //             }
    //             return;
    //         }
            
    //         // Try to show cast dialog to connect to a device
    //         const shown = await CastContext.showCastDialog();
    //         console.log("🚀 ~ castToTV ~ dialog shown:", shown);
            
    //         if (!shown) {
    //             // Dialog didn't show - likely no devices available or SDK issue
    //             Alert.alert(
    //                 'אין מכשיר זמין',
    //                 'לא נמצא מכשיר Chromecast ברשת. ודא שהמכשיר והטלפון באותה רשת WiFi.'
    //             );
    //         }
    //     } catch (error) {
    //         console.error("🚀 ~ castToTV ~ error:", error);
    //         Alert.alert('שגיאה', 'שגיאה בהקרנה למסך גדול');
    //     }
    // };

    function isLessonFavorite() {
        const favoriteLessons = user?.favoriteLessons
        if (favoriteLessons && favoriteLessons?.length > 0) {
            const isLessonFavorite = favoriteLessons?.some((favLesson: FavoriteLesson) => {
                return favLesson.id === lessonId
            })
            setIsFavorite(isLessonFavorite)
        }
    }
    async function fetchLesson() {
        try {
            if (category?.id && lessonId) {
                const lessonIdString = Array.isArray(lessonId) ? lessonId[0] : lessonId;

                const lesson = categoryLessons?.find((lesson: Lesson) => lesson.id === lessonIdString);
                if (lesson) {
                    setLesson(lesson);
                    setIndex(lesson.index)
                } else {
                    const lessonData = await fetchLessonById(lessonIdString);
                    if (lessonData) {
                        setLesson(lessonData);
                        setIndex(lessonData.index)
                    } else {
                        Alert.alert('No lesson found')
                        router.back()
                    }
                }
            }
        } catch (err) {
            console.error("Error fetching lesson:", err);
            setLesson(null);
        } finally {
            setLoading(false);
        }
    }


    function handlePlayPause() {
        if (!mediaState.initialPlay) {
            changeMediaState('initialPlay', true)
        }
        changeMediaState('isPaused', !mediaState.isPaused);
    };

    function navigateToNextLesson() {
        if (!Array.isArray(categoryLessons)) return;
        const currentId = Array.isArray(lessonId) ? lessonId[0] : (lessonId as string | undefined);
        if (!currentId) return;
        const pos = categoryLessons.findIndex((l: Lesson) => l.id === currentId);
        const nextLesson = pos > -1 ? categoryLessons[pos + 1] : undefined;
        console.log('NEXT_DEBUG navigate pos:', pos, 'nextLessonId:', nextLesson?.id);
        if (nextLesson) {
            router.push({ pathname: `/lesson/[lessonId]`, params: { lessonId: nextLesson.id } });
        }
    }

    async function onAddToFavoriteLessons() {
        if (lesson && user?.uid) {
            const { lesson: favoriteLesson, status } = await addLessonToFavorites(user?.uid, lesson)
            if (status === 'error') {
                return Alert.alert('אירעה תקלה, נסה שוב מאוחר יותר')
            }
            if (status === 'success') {
                setIsFavorite(true)
                refreshUserData()
            }
        }
    }

    async function onRemoveFromFavoriteLessons() {
        if (isFavorite && lesson && user?.uid) {
            const lessonIdString = Array.isArray(lessonId) ? lessonId[0] : lessonId;
            const { status } = await removeLessonFromFavorites(user.uid, lessonIdString)
            if (status === 'success') {
                setIsFavorite(false)
                refreshUserData()
            } else {
                Alert.alert('An error occured')
            }
        }
    }

    function navigateToEditLesson() {
        router.push(`/admin/form?type=lesson&isEdit=true&id=${lesson?.id}&categoryId=${category?.id}`)
    }


    console.log('NEXT_DEBUG render - nextBtnEnabled:', nextBtnEnabled);
    
    return (
        <View className="flex-1 bg-white">
            <EditButton onPress={navigateToEditLesson} />
            <ScrollView
                contentContainerStyle={{ paddingTop: 64, paddingHorizontal: 16, paddingBottom: 300 }}
                showsVerticalScrollIndicator={false}
            >
            <View className="w-full items-center mb-5">
                <Text className="text-2xl font-bold text-center rtl:text-right" style={{ color: colors.primaryDarker }}>
                    {category?.name}
                </Text>
            </View>

            <View className="mb-6">
                <View className="relative rounded-lg overflow-hidden">
                    {/* Hidden CastButton to ensure discovery initializes */}
                    <CastButton style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
                    <Video
                        ref={videoRef}
                        allowsExternalPlayback
                        onFullscreenPlayerWillPresent={() => {
                            Orientation.lockToLandscape()
                          }}
                          onFullscreenPlayerWillDismiss={() => {
                            Orientation.lockToPortrait()
                          }}
                        source={{ uri: mediaState.videoUri }}
                        className="w-full h-56 rounded-lg"
                        style={{ width: '100%', height: 246 }} // 56 tailwind units = 224px
                        resizeMode="cover"
                        paused={mediaState.isPaused}
                        // onLoad={() => console.log('Video loaded')}
                        onError={(error) => console.error('Video error:', error)}
                        repeat={false}
                        controls={!mediaState.initialPlay ? false : true}
                        playInBackground
                    />
                    {mediaState.isPaused && (
                        <TouchableOpacity
                            className="absolute inset-0 items-center justify-center"
                            onPress={handlePlayPause}
                        >
                            <Image source={{ uri: mediaState.imageUri }} className="w-full h-full rounded-lg" />
                            <View className="absolute w-16 h-16 rounded-full bg-white/30 items-center justify-center"
                                style={{ backgroundColor: colors.primaryDarker }}>
                                <Ionicons name="play" size={36} color="white" />
                            </View>
                        </TouchableOpacity>
                    )}
                </View>
                <View className="w-full items-center gap-2">
                    <Text className="text-2xl font-bold mt-4 text-center">
                        {lesson?.name}
                    </Text>
                    <Text className="text-xl ">
                        {lesson?.description}
                    </Text>
                </View>
            </View>

            <View className="mt-[2%] mb-8 px-5 gap-1">
                    {/* <CastButton style={{display: 'none'}}/> */}
                <TouchableOpacity
                    className="rounded-md py-3 mb-3"
                    style={{ backgroundColor: colors.primaryDarker }}
                    activeOpacity={0.8}
                    onPress={castToTV}
                >
                    <Text
                        className="text-white text-center font-bold text-[23px]"
                        style={{ fontFamily: "IBMPlexSansHebrew-SemiBold" }}
                    >
                        להקרנה במסך גדול 
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    className="rounded-md py-3"
                    style={{ backgroundColor: isFavorite ? colors.primaryRed : colors.secondary }}
                    activeOpacity={0.8}
                    onPress={isFavorite ? onRemoveFromFavoriteLessons : onAddToFavoriteLessons}
                >
                    <Text
                        className="text-white text-center font-bold text-[23px]"
                        style={{ fontFamily: "IBMPlexSansHebrew-SemiBold" }}
                    >
                        {isFavorite ? 'הסרה מהמועדפים' : 'הוספה למועדפים'}
                    </Text>
                </TouchableOpacity>
            </View>

            </ScrollView>

            {nextBtnEnabled && (
                <TouchableOpacity
                    style={{
                        position: 'absolute',
                        bottom: 120,
                        alignSelf: 'center',
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 100
                    }}
                    onPress={() => {
                        console.log('NEXT_DEBUG: Button pressed!');
                        navigateToNextLesson();
                    }}
                >
                    <Ionicons name="chevron-back" size={20} color={'#576697'} />
                    <Text className="font-extrabold text-2xl" style={{ color: '#576697' }}>הבא </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
