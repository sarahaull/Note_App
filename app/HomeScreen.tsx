import React, { useEffect, useRef, useState } from 'react';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  ScrollView,
  Animated,
  Easing,
  ImageBackground,
} from 'react-native';

import { useRouter } from 'expo-router';

import { useTodoStore } from '../store/useTodoStore';
import { useThemeStore } from '../store/useThemeStore';

import { Ionicons } from '@expo/vector-icons';




const { width, height } = Dimensions.get('window');




const BACKGROUND_IMAGE = require('../assets/images/makan.jpg');




const COLORS = {
  sugarCookie: '#D8C99B',

  wildRaspberry: '#C94F78',

  morningMist: '#C7DAD8',

  mallowFluff: '#F0EEF3',

  softPink: '#FAD8E3',

  blush: '#FCE8EF',

  darkAccent: '#8B5368',

  ivory: '#FFF9F5',

  gold: '#C9A24D',

  rose: '#E7839E',

  dustyRose: '#B95C78',

  cream: '#FFF5F7',
};


// ============================================================
// RAIN ICONS
// ============================================================

const RAIN_ICONS = [
  '✦',
  '♥',
  '❀',
  '✧',
  '❁',
  '♡',
];




const RAIN_COLORS = [
  '#FF4D6D',
  '#E63946',
  '#FF6B81',
  '#D90429',
  '#FF8FA3',
  '#C94F78',
];




const PremiumRain = ({
  isDark,
}: {
  isDark: boolean;
}) => {
  const styles = getStyles(isDark);

  const [drops] = useState(() =>
    Array.from(
      { length: 16 },
      (_, i) => ({
        id: i,

        left:
          Math.random() * width,

        duration:
          5000 +
          Math.random() * 5000,

        delay:
          Math.random() * 5000,

        size:
          14 +
          Math.random() * 12,

        icon:
          RAIN_ICONS[
            Math.floor(
              Math.random() *
                RAIN_ICONS.length
            )
          ],

        color:
          RAIN_COLORS[
            Math.floor(
              Math.random() *
                RAIN_COLORS.length
            )
          ],
      })
    )
  );

  return (
    <View
      style={styles.rainContainer}
      pointerEvents="none"
    >
      {drops.map((drop) => (
        <RainDrop
          key={drop.id}
          drop={drop}
          isDark={isDark}
        />
      ))}
    </View>
  );
};




const RainDrop = ({
  drop,
  isDark,
}: {
  drop: any;
  isDark: boolean;
}) => {
  const translateY = useRef(
    new Animated.Value(-100)
  ).current;

  const translateX = useRef(
    new Animated.Value(0)
  ).current;

  const spin = useRef(
    new Animated.Value(0)
  ).current;

  const opacity = useRef(
    new Animated.Value(0)
  ).current;


  useEffect(() => {
    const animation =
      Animated.loop(
        Animated.sequence([
          Animated.delay(
            drop.delay
          ),

          Animated.parallel([
            Animated.timing(
              translateY,
              {
                toValue:
                  height + 100,

                duration:
                  drop.duration,

                easing:
                  Easing.linear,

                useNativeDriver: true,
              }
            ),

            Animated.sequence([
              Animated.timing(
                opacity,
                {
                  toValue: 0.5,

                  duration: 700,

                  useNativeDriver: true,
                }
              ),

              Animated.timing(
                opacity,
                {
                  toValue: 0.15,

                  duration:
                    drop.duration -
                    700,

                  useNativeDriver: true,
                }
              ),
            ]),

            Animated.timing(
              translateX,
              {
                toValue:
                  30,

                duration:
                  drop.duration / 2,

                easing:
                  Easing.inOut(
                    Easing.sin
                  ),

                useNativeDriver: true,
              }
            ),

            Animated.timing(
              spin,
              {
                toValue: 1,

                duration:
                  drop.duration,

                easing:
                  Easing.linear,

                useNativeDriver: true,
              }
            ),
          ]),

          Animated.parallel([
            Animated.timing(
              translateY,
              {
                toValue: -100,

                duration: 0,

                useNativeDriver: true,
              }
            ),

            Animated.timing(
              opacity,
              {
                toValue: 0,

                duration: 0,

                useNativeDriver: true,
              }
            ),

            Animated.timing(
              translateX,
              {
                toValue: 0,

                duration: 0,

                useNativeDriver: true,
              }
            ),

            Animated.timing(
              spin,
              {
                toValue: 0,

                duration: 0,

                useNativeDriver: true,
              }
            ),
          ]),
        ])
      );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    drop.delay,
    drop.duration,
    translateY,
    translateX,
    spin,
    opacity,
  ]);


  const rotate =
    spin.interpolate({
      inputRange: [0, 1],

      outputRange: [
        '0deg',
        '360deg',
      ],
    });


  return (
    <Animated.Text
      style={{
        position: 'absolute',

        left: drop.left,

        top: 0,

        fontSize: drop.size,

        color: drop.color,

        opacity,

        textShadowColor:
          'rgba(255, 255, 255, 0.45)',

        textShadowOffset: {
          width: 0,
          height: 1,
        },

        textShadowRadius: 3,

        transform: [
          {
            translateY,
          },

          {
            translateX,
          },

          {
            rotate,
          },
        ],
      }}
    >
      {drop.icon}
    </Animated.Text>
  );
};




const FloatingCard = ({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) => {
  const translateY = useRef(
    new Animated.Value(0)
  ).current;


  useEffect(() => {
    const animation =
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),

          Animated.timing(
            translateY,
            {
              toValue: -7,

              duration: 1800,

              easing:
                Easing.inOut(
                  Easing.sin
                ),

              useNativeDriver: true,
            }
          ),

          Animated.timing(
            translateY,
            {
              toValue: 0,

              duration: 1800,

              easing:
                Easing.inOut(
                  Easing.sin
                ),

              useNativeDriver: true,
            }
          ),
        ])
      );

    animation.start();

    return () => {
      animation.stop();
    };
  }, [delay, translateY]);


  return (
    <Animated.View
      style={{
        flex: 1,

        transform: [
          {
            translateY,
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
};




export default function HomeScreen() {

  const {
    todos,
    remainingTodos,
    loadTodos,
  } = useTodoStore();


  const {
    theme,
    toggleTheme,
  } = useThemeStore();


  const router = useRouter();


  const isDark =
    theme === 'dark';


  const styles =
    getStyles(isDark);


  const totalTodos =
    todos.length;


  const completedTodos =
    todos.filter(
      (todo) =>
        todo.completed
    ).length;


  const remaining =
    remainingTodos();


  useEffect(() => {
    loadTodos();
  }, []);


  return (
    <ImageBackground
      source={BACKGROUND_IMAGE}
      style={styles.background}
      resizeMode="cover"
    >

      {/* ====================================================
          BACKGROUND OVERLAY
          ==================================================== */}

      <View
        style={
          styles.backgroundOverlay
        }
      >

        <SafeAreaView
          style={styles.container}
        >

          <StatusBar
            barStyle={
              isDark
                ? 'light-content'
                : 'dark-content'
            }

            backgroundColor="transparent"

            translucent
          />


          {/* ==================================================
              RAIN
              ================================================== */}

          <PremiumRain
            isDark={isDark}
          />


          {/* ==================================================
              HEADER
              ================================================== */}

          <View
            style={styles.header}
          >

            <View
              style={styles.logoRow}
            >

              <View
                style={
                  styles.logoCircle
                }
              >
                <Ionicons
                  name="sparkles"
                  size={18}
                  color={
                    isDark
                      ? '#FFD2DF'
                      : COLORS.wildRaspberry
                  }
                />
              </View>


              <View>
                <Text
                  style={
                    styles.headerTitle
                  }
                >
                  PetalNotes
                </Text>

                <Text
                  style={
                    styles.headerSubtitle
                  }
                >
                  little things, lovely
                  moments ♡
                </Text>
              </View>

            </View>


            {/* THEME BUTTON */}

            <TouchableOpacity
              style={
                styles.themeButton
              }

              onPress={
                toggleTheme
              }

              activeOpacity={0.8}
            >

              <Ionicons
                name={
                  isDark
                    ? 'sunny'
                    : 'moon'
                }

                size={19}

                color={
                  isDark
                    ? '#FFD6E3'
                    : COLORS.wildRaspberry
                }
              />

            </TouchableOpacity>

          </View>


          {/* ==================================================
              CONTENT
              ================================================== */}

          <ScrollView
            contentContainerStyle={
              styles.content
            }

            showsVerticalScrollIndicator={
              false
            }
          >


            {/* =================================================
                GREETING
                ================================================= */}

            <View
              style={
                styles.greetingContainer
              }
            >

              <Text
                style={
                  styles.smallGreeting
                }
              >
                ✿ WELCOME BACK ✿
              </Text>


              <Text
                style={styles.greeting}
              >
                Hai, Kamu Hebat! 🌷
              </Text>


              <Text
                style={
                  styles.subGreeting
                }
              >
                Mulai harimu dengan
                hal positif ✨
              </Text>

            </View>


            {/* =================================================
                STATISTICS
                ================================================= */}

            <View
              style={styles.statsCard}
            >

              {/* TOTAL */}

              <View
                style={styles.statItem}
              >

                <View
                  style={
                    styles.statIconPink
                  }
                >

                  <Ionicons
                    name="document-text"
                    size={17}
                    color="#C94F78"
                  />

                </View>


                <Text
                  style={
                    styles.statNumber
                  }
                >
                  {totalTodos}
                </Text>


                <Text
                  style={
                    styles.statLabel
                  }
                >
                  Total Todo
                </Text>

              </View>


              <View
                style={
                  styles.statDivider
                }
              />


              {/* COMPLETED */}

              <View
                style={styles.statItem}
              >

                <View
                  style={
                    styles.statIconGreen
                  }
                >

                  <Ionicons
                    name="checkmark-circle"
                    size={17}
                    color="#6FA080"
                  />

                </View>


                <Text
                  style={[
                    styles.statNumber,

                    styles.statCompleted,
                  ]}
                >
                  {completedTodos}
                </Text>


                <Text
                  style={
                    styles.statLabel
                  }
                >
                  Selesai
                </Text>

              </View>


              <View
                style={
                  styles.statDivider
                }
              />


              {/* REMAINING */}

              <View
                style={styles.statItem}
              >

                <View
                  style={
                    styles.statIconGold
                  }
                >

                  <Ionicons
                    name="time"
                    size={17}
                    color="#C49A45"
                  />

                </View>


                <Text
                  style={[
                    styles.statNumber,

                    styles.statRemaining,
                  ]}
                >
                  {remaining}
                </Text>


                <Text
                  style={
                    styles.statLabel
                  }
                >
                  Tersisa
                </Text>

              </View>

            </View>


            {/* =================================================
                CARD CONTAINER
                ================================================= */}

            <View
              style={
                styles.cardContainer
              }
            >


              {/* =================================================
                  NOTE CARD
                  ================================================= */}

              <FloatingCard
                delay={0}
              >

                <TouchableOpacity
                  style={[
                    styles.card,

                    styles.cardNote,
                  ]}

                  onPress={() =>
                    router.push(
                      '/NoteScreen'
                    )
                  }

                  activeOpacity={0.88}
                >

                  <View
                    style={
                      styles.cardRibbon
                    }
                  >

                    <Text
                      style={
                        styles.ribbonText
                      }
                    >
                      ✿ NOTE
                    </Text>

                  </View>


                  <View
                    style={
                      styles.cardIconContainer
                    }
                  >

                    <Ionicons
                      name="book"
                      size={30}
                      color="#FFFFFF"
                    />

                  </View>


                  <Text
                    style={
                      styles.cardTitle
                    }
                  >
                    Catatan
                  </Text>


                  <Text
                    style={
                      styles.cardDescription
                    }
                  >
                    Tulis cerita kecil,
                    {'\n'}
                    ide, dan harimu ♡
                  </Text>


                  <View
                    style={
                      styles.cardBadge
                    }
                  >

                    <Ionicons
                      name="create-outline"
                      size={13}
                      color="#FFFFFF"
                      style={{
                        marginRight: 5,
                      }}
                    />

                    <Text
                      style={
                        styles.cardBadgeText
                      }
                    >
                      Tulis
                    </Text>

                  </View>

                </TouchableOpacity>

              </FloatingCard>


              {/* =================================================
                  TODO CARD
                  ================================================= */}

              <FloatingCard
                delay={500}
              >

                <TouchableOpacity
                  style={[
                    styles.card,

                    styles.cardTodo,
                  ]}

                  onPress={() =>
                    router.push(
                      '/TodoScreen'
                    )
                  }

                  activeOpacity={0.88}
                >

                  <View
                    style={[
                      styles.cardRibbon,

                      styles.todoRibbon,
                    ]}
                  >

                    <Text
                      style={
                        styles.ribbonText
                      }
                    >
                      ♡ TODO
                    </Text>

                  </View>


                  <View
                    style={[
                      styles.cardIconContainer,

                      styles.todoIcon,
                    ]}
                  >

                    <Ionicons
                      name="checkmark-done"
                      size={30}
                      color="#FFFFFF"
                    />

                  </View>


                  <Text
                    style={
                      styles.cardTitle
                    }
                  >
                    Todo List
                  </Text>


                  <Text
                    style={
                      styles.cardDescription
                    }
                  >
                    Rapikan tugasmu,
                    {'\n'}
                    satu per satu ✨
                  </Text>


                  <View
                    style={[
                      styles.cardBadge,

                      styles.todoBadge,
                    ]}
                  >

                    <Ionicons
                      name="sparkles"
                      size={12}
                      color="#FFFFFF"
                      style={{
                        marginRight: 5,
                      }}
                    />


                    <Text
                      style={
                        styles.cardBadgeText
                      }
                    >
                      {remaining > 0
                        ? `${remaining} Tersisa`
                        : 'Selesai!'}
                    </Text>

                  </View>

                </TouchableOpacity>

              </FloatingCard>

            </View>


            {/* =================================================
                QUOTE
                ================================================= */}

            <View
              style={
                styles.quoteContainer
              }
            >

              <View
                style={
                  styles.quoteDecor
                }
              >

                <Text
                  style={
                    styles.quoteDecorText
                  }
                >
                  ♡
                </Text>

              </View>


              <Text
                style={
                  styles.quoteText
                }
              >
                “Jangan tunda
                pekerjaanmu,
                {'\n'}
                lakukan perlahan
                dengan cinta.”
              </Text>


              <View
                style={
                  styles.quoteLine
                }
              />


              <Text
                style={
                  styles.quoteAuthor
                }
              >
                — a little reminder
                for you ♡
              </Text>

            </View>


            {/* =================================================
                FOOTER
                ================================================= */}

            <Text
              style={
                styles.bottomText
              }
            >
              made with ♡ for your
              lovely days
            </Text>


          </ScrollView>

        </SafeAreaView>

      </View>

    </ImageBackground>
  );
}


// ============================================================
// STYLES
// ============================================================

const getStyles = (
  isDark: boolean
) =>
  StyleSheet.create({

    // ========================================================
    // BACKGROUND
    // ========================================================

    background: {
      flex: 1,

      width: '100%',

      height: '100%',
    },


    backgroundOverlay: {
      flex: 1,

      backgroundColor: isDark
        ? 'rgba(34, 20, 29, 0.76)'
        : 'rgba(255, 242, 247, 0.74)',
    },


    // ========================================================
    // MAIN CONTAINER
    // ========================================================

    container: {
      flex: 1,

      backgroundColor:
        'transparent',
    },


    // ========================================================
    // RAIN CONTAINER
    // ========================================================

    rainContainer: {
      ...StyleSheet.absoluteFillObject,

      zIndex: 1,

      overflow: 'hidden',

      backgroundColor:
        'transparent',
    },


    // ========================================================
    // HEADER
    // ========================================================

    header: {
      flexDirection: 'row',

      justifyContent:
        'space-between',

      alignItems: 'center',

      paddingHorizontal: 20,

      paddingTop: 12,

      paddingBottom: 14,

      backgroundColor: isDark
        ? 'rgba(54, 30, 43, 0.88)'
        : 'rgba(255, 248, 251, 0.88)',

      borderBottomWidth: 1,

      borderBottomColor: isDark
        ? 'rgba(255, 180, 205, 0.20)'
        : 'rgba(201, 79, 120, 0.16)',

      zIndex: 10,
    },


    logoRow: {
      flexDirection: 'row',

      alignItems: 'center',
    },


    logoCircle: {
      width: 40,

      height: 40,

      borderRadius: 20,

      backgroundColor: isDark
        ? '#5A3045'
        : '#FFE1EB',

      justifyContent: 'center',

      alignItems: 'center',

      marginRight: 10,

      borderWidth: 1,

      borderColor: isDark
        ? '#89556C'
        : '#F2B5C9',

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 3,
      },

      shadowOpacity: 0.15,

      shadowRadius: 5,

      elevation: 3,
    },


    headerTitle: {
      fontSize: 22,

      fontWeight: '800',

      color: isDark
        ? '#FFE0EA'
        : '#A83F63',

      letterSpacing: 0.8,
    },


    headerSubtitle: {
      fontSize: 9,

      marginTop: 1,

      color: isDark
        ? '#CDA8B7'
        : '#B7798E',

      letterSpacing: 0.8,
    },


    themeButton: {
      width: 42,

      height: 42,

      borderRadius: 21,

      backgroundColor: isDark
        ? 'rgba(90, 45, 65, 0.92)'
        : 'rgba(255, 225, 235, 0.94)',

      justifyContent: 'center',

      alignItems: 'center',

      borderWidth: 1,

      borderColor: isDark
        ? '#8B536A'
        : '#E9A8BC',

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 3,
      },

      shadowOpacity: 0.15,

      shadowRadius: 5,

      elevation: 3,
    },


    // ========================================================
    // CONTENT
    // ========================================================

    content: {
      paddingHorizontal: 20,

      paddingBottom: 42,

      zIndex: 2,
    },


    // ========================================================
    // GREETING
    // ========================================================

    greetingContainer: {
      marginTop: 28,

      marginBottom: 22,

      paddingHorizontal: 4,
    },


    smallGreeting: {
      fontSize: 10,

      fontWeight: '800',

      letterSpacing: 2,

      color: isDark
        ? '#E99BB4'
        : '#C95A7D',

      marginBottom: 8,
    },


    greeting: {
      fontSize: 28,

      fontWeight: '800',

      color: isDark
        ? '#FFE0EA'
        : '#663746',

      letterSpacing: -0.5,
    },


    subGreeting: {
      fontSize: 13,

      color: isDark
        ? '#C7A9B5'
        : '#98707D',

      marginTop: 7,

      fontWeight: '500',
    },


    // ========================================================
    // STATISTICS CARD
    // ========================================================

    statsCard: {
      flexDirection: 'row',

      backgroundColor: isDark
        ? 'rgba(47, 30, 39, 0.90)'
        : 'rgba(255, 251, 252, 0.92)',

      borderRadius: 22,

      paddingVertical: 17,

      paddingHorizontal: 8,

      width: '100%',

      justifyContent:
        'space-around',

      alignItems: 'center',

      borderWidth: 1,

      borderColor: isDark
        ? 'rgba(255, 190, 210, 0.20)'
        : 'rgba(201, 79, 120, 0.14)',

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 7,
      },

      shadowOpacity: 0.12,

      shadowRadius: 14,

      elevation: 4,

      marginBottom: 30,
    },


    statItem: {
      alignItems: 'center',

      flex: 1,
    },


    statIconPink: {
      width: 32,

      height: 32,

      borderRadius: 16,

      backgroundColor: isDark
        ? '#4A2939'
        : '#FFE5ED',

      justifyContent: 'center',

      alignItems: 'center',
    },


    statIconGreen: {
      width: 32,

      height: 32,

      borderRadius: 16,

      backgroundColor: isDark
        ? '#293B34'
        : '#E8F3EC',

      justifyContent: 'center',

      alignItems: 'center',
    },


    statIconGold: {
      width: 32,

      height: 32,

      borderRadius: 16,

      backgroundColor: isDark
        ? '#463A27'
        : '#FBF2D9',

      justifyContent: 'center',

      alignItems: 'center',
    },


    statNumber: {
      fontSize: 24,

      fontWeight: '800',

      color: isDark
        ? '#FFE1EA'
        : '#4B303B',

      marginTop: 6,
    },


    statCompleted: {
      color: '#6FA080',
    },


    statRemaining: {
      color: '#A66BB4',
    },


    statLabel: {
      fontSize: 11,

      color: isDark
        ? '#A98D9A'
        : '#A57D8B',

      marginTop: 3,

      fontWeight: '600',
    },


    statDivider: {
      width: 1,

      height: 48,

      backgroundColor: isDark
        ? 'rgba(255, 190, 210, 0.16)'
        : '#F3DDE4',
    },


    // ========================================================
    // CARD CONTAINER
    // ========================================================

    cardContainer: {
      flexDirection: 'row',

      justifyContent:
        'space-between',

      gap: 14,

      marginBottom: 28,
    },


    // ========================================================
    // CARD
    // ========================================================

    card: {
      flex: 1,

      borderRadius: 26,

      padding: 18,

      alignItems: 'center',

      borderWidth: 1,

      minHeight: 235,

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 9,
      },

      shadowOpacity: 0.16,

      shadowRadius: 14,

      elevation: 6,
    },


    cardNote: {
      backgroundColor: isDark
        ? 'rgba(77, 38, 54, 0.92)'
        : 'rgba(255, 232, 240, 0.94)',

      borderColor: isDark
        ? 'rgba(255, 175, 200, 0.26)'
        : 'rgba(201, 79, 120, 0.18)',
    },


    cardTodo: {
      backgroundColor: isDark
        ? 'rgba(61, 43, 68, 0.92)'
        : 'rgba(247, 237, 255, 0.94)',

      borderColor: isDark
        ? 'rgba(220, 180, 235, 0.24)'
        : 'rgba(180, 145, 205, 0.18)',
    },


    // ========================================================
    // RIBBON
    // ========================================================

    cardRibbon: {
      alignSelf: 'flex-start',

      paddingHorizontal: 9,

      paddingVertical: 4,

      borderRadius: 8,

      backgroundColor: isDark
        ? '#713B53'
        : '#F5B6C9',

      marginBottom: 13,
    },


    todoRibbon: {
      backgroundColor: isDark
        ? '#664D72'
        : '#D8C0E4',
    },


    ribbonText: {
      fontSize: 8,

      fontWeight: '800',

      letterSpacing: 1,

      color: '#FFFFFF',
    },


    // ========================================================
    // CARD ICON
    // ========================================================

    cardIconContainer: {
      width: 62,

      height: 62,

      borderRadius: 22,

      backgroundColor:
        COLORS.wildRaspberry,

      justifyContent: 'center',

      alignItems: 'center',

      marginBottom: 14,

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 5,
      },

      shadowOpacity: 0.28,

      shadowRadius: 8,

      elevation: 4,
    },


    todoIcon: {
      backgroundColor:
        '#B77AC5',

      shadowColor:
        '#A66BB4',
    },


    cardTitle: {
      fontSize: 18,

      fontWeight: '800',

      color: isDark
        ? '#FFE1EA'
        : '#573541',

      marginBottom: 7,
    },


    cardDescription: {
      fontSize: 11,

      color: isDark
        ? '#CBAEB9'
        : '#916F7C',

      textAlign: 'center',

      marginBottom: 14,

      lineHeight: 17,
    },


    // ========================================================
    // BADGE
    // ========================================================

    cardBadge: {
      flexDirection: 'row',

      alignItems: 'center',

      paddingHorizontal: 13,

      paddingVertical: 7,

      borderRadius: 15,

      backgroundColor:
        COLORS.wildRaspberry,
    },


    todoBadge: {
      backgroundColor:
        '#A66BB4',
    },


    cardBadgeText: {
      fontSize: 11,

      fontWeight: '700',

      color: '#FFFFFF',
    },


    // ========================================================
    // QUOTE
    // ========================================================

    quoteContainer: {
      marginTop: 4,

      paddingHorizontal: 18,

      alignItems: 'center',

      backgroundColor: isDark
        ? 'rgba(48, 30, 39, 0.90)'
        : 'rgba(255, 249, 251, 0.93)',

      borderRadius: 24,

      paddingVertical: 24,

      borderWidth: 1,

      borderColor: isDark
        ? 'rgba(255, 190, 210, 0.20)'
        : 'rgba(201, 79, 120, 0.14)',

      shadowColor:
        '#C94F78',

      shadowOffset: {
        width: 0,
        height: 5,
      },

      shadowOpacity: 0.08,

      shadowRadius: 10,

      elevation: 3,
    },


    quoteDecor: {
      width: 36,

      height: 36,

      borderRadius: 18,

      backgroundColor: isDark
        ? '#542F40'
        : '#FFE1EB',

      justifyContent: 'center',

      alignItems: 'center',

      marginBottom: 10,
    },


    quoteDecorText: {
      fontSize: 20,

      color: isDark
        ? '#FFB8CC'
        : '#C94F78',
    },


    quoteText: {
      fontSize: 15,

      fontStyle: 'italic',

      fontWeight: '600',

      color: isDark
        ? '#FFE1EA'
        : '#62404B',

      textAlign: 'center',

      lineHeight: 23,
    },


    quoteLine: {
      width: 45,

      height: 1,

      backgroundColor: isDark
        ? '#8B5368'
        : '#E6A9BA',

      marginVertical: 10,
    },


    quoteAuthor: {
      fontSize: 10,

      color: isDark
        ? '#B99AA6'
        : '#A6818D',

      fontWeight: '500',

      letterSpacing: 0.4,
    },


    // ========================================================
    // FOOTER
    // ========================================================

    bottomText: {
      textAlign: 'center',

      fontSize: 10,

      color: isDark
        ? '#9D7D89'
        : '#B08A96',

      marginTop: 18,

      letterSpacing: 0.7,
    },

  });