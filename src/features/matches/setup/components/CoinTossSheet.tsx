import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Check, RotateCw } from 'lucide-react-native';
import { AppText, Button, Card, Sheet, Tap } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import type { useNewMatchController } from '../hooks/useNewMatchController';
import { CoinFace } from './CoinFace';

type Props = Pick<ReturnType<typeof useNewMatchController>, 'colors' | 'store' | 'teamA' | 'teamB' | 'tossWinner' | 'coinSheetOpen' | 'coinSide' | 'coinCallerTeamId' | 'setCoinCallerTeamId' | 'coinCall' | 'setCoinCall' | 'coinFlipping' | 'coinStyle' | 'closeCoinSheet' | 'flipCoin' | 'flipAgain' | 'teamName'>;

export function CoinTossSheet({ controller }: { controller: Props }) {
  const { colors, store, teamA, teamB, tossWinner, coinSheetOpen, coinSide, coinCallerTeamId, setCoinCallerTeamId, coinCall, setCoinCall, coinFlipping, coinStyle, closeCoinSheet, flipCoin, flipAgain, teamName } = controller;
  const [coinOverlayVisible, setCoinOverlayVisible] = useState(false);
  const showLandingRef = useRef(false);
  const handleSheetClosed = useCallback(() => {
    if (showLandingRef.current) {
      setCoinOverlayVisible(true);
    }
  }, []);

  useEffect(() => {
    if (coinFlipping) {
      showLandingRef.current = true;
      setCoinOverlayVisible(true);
    }
  }, [coinFlipping]);

  useEffect(() => {
    if (coinSheetOpen) {
      showLandingRef.current = false;
      setCoinOverlayVisible(false);
    }
  }, [coinSheetOpen]);

  return (
    <>
      <Sheet
        visible={coinSheetOpen}
        onClose={closeCoinSheet}
        onClosed={handleSheetClosed}
        title="Flip the coin"
        subtitle="Choose a team and its call before flipping."
      >
    <View style={{ alignItems: 'center', gap: 16, paddingVertical: 8 }}>
      <Animated.View
        style={[
          {
            width: 144,
            height: 144,
            borderRadius: 72,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: '#000000',
            shadowOpacity: 0.45,
            shadowRadius: 16,
            shadowOffset: { width: 8, height: 12 },
            elevation: 14,
          },
          coinStyle,
        ]}
      >
        {coinSide ? <CoinFace side={coinSide} /> : (
          <View
            style={{
              position: 'absolute',
              left: 5,
              top: 5,
              right: 5,
              bottom: 5,
              borderRadius: 67,
              borderWidth: 3,
              borderColor: '#FFF3B0',
              backgroundColor: '#D69A2E',
              alignItems: 'center',
              justifyContent: 'center',
              backfaceVisibility: 'hidden',
              shadowColor: '#FFF2A5',
              shadowOpacity: 0.55,
              shadowRadius: 8,
              shadowOffset: { width: -3, height: -3 },
            }}
          >
            <AppText variant="title" style={{ color: '#50330B' }}>{coinFlipping ? '•' : '?'}</AppText>
          </View>
        )}
      </Animated.View>
      <AppText variant="bodyStrong" color="textMuted" style={{ textAlign: 'center' }}>
        {coinFlipping ? 'Flipping…' : coinSide ? `It landed on ${coinSide}.` : 'Tap below to flip.'}
      </AppText>
    </View>
    {!coinSide ? (
      <View style={{ gap: 12 }}>
        <AppText variant="label" color="textMuted">Which team is calling?</AppText>
        <View style={{ gap: 8 }}>
          {[teamA, teamB].map((teamId) => {
            const team = store.teams.find((item) => item.id === teamId);
            if (!team) return null;
            const selected = coinCallerTeamId === teamId;
            return (
              <Tap
                key={teamId}
                onPress={() => setCoinCallerTeamId(teamId)}
                accessibilityState={{ selected }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 12,
                  padding: 12,
                  borderRadius: 16,
                  backgroundColor: selected ? colors.primarySoft : colors.surfaceAlt,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : 'transparent',
                }}
              >
                <Avatar name={team.short} color={team.color} size={38} badge={team.badge} />
                <AppText variant="bodyStrong" style={{ flex: 1 }}>{team.name}</AppText>
                {selected ? <Check size={18} color={colors.primary} strokeWidth={2.8} /> : null}
              </Tap>
            );
          })}
        </View>
        <AppText variant="label" color="textMuted">The team calls</AppText>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {(['Heads', 'Tails'] as const).map((side) => (
            <View key={side} style={{ flex: 1 }}>
              <Button
                label={side}
                variant={coinCall === side ? 'soft' : 'secondary'}
                disabled={!coinCallerTeamId}
                onPress={() => setCoinCall(side)}
              />
            </View>
          ))}
        </View>
        <Button
          label="Flip coin"
          icon={RotateCw}
          variant="primary"
          disabled={!coinCallerTeamId || !coinCall}
          onPress={flipCoin}
        />
      </View>
    ) : (
      <View style={{ gap: 12 }}>
        <Card
          style={{
            alignItems: 'center',
            gap: 8,
            paddingVertical: 20,
            backgroundColor: colors.primarySoft,
            borderWidth: 1,
            borderColor: colors.primary,
          }}
        >
          <AppText variant="label" color="primary">Toss winner</AppText>
          <AppText variant="title" color="primary" style={{ textAlign: 'center' }}>
            {teamName(tossWinner)}
          </AppText>
          <AppText variant="caption" color="textMuted" style={{ textAlign: 'center' }}>
            {teamName(coinCallerTeamId)} called {coinCall}. The coin landed on {coinSide}.
          </AppText>
        </Card>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Button label="Flip again" icon={RotateCw} variant="secondary" onPress={flipAgain} />
          </View>
          <View style={{ flex: 1 }}>
            <Button label="Use toss result" variant="soft" onPress={closeCoinSheet} />
          </View>
        </View>
      </View>
    )}
      </Sheet>
      <Modal
        visible={coinOverlayVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setCoinOverlayVisible(false)}
      >
        <Pressable
          onPress={() => {
            if (!coinFlipping) setCoinOverlayVisible(false);
          }}
          accessibilityLabel="Dismiss coin result"
          style={{
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.72)',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <Animated.View
            style={[
              {
                width: 240,
                height: 240,
                alignItems: 'center',
                justifyContent: 'center',
              },
            ]}
          >
            <Animated.View
              style={[
                {
                  width: 164,
                  height: 164,
                  borderRadius: 82,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#000',
                  shadowOpacity: 0.55,
                  shadowRadius: 24,
                  shadowOffset: { width: 10, height: 18 },
                  elevation: 20,
                },
                coinStyle,
              ]}
            >
              {coinSide ? (
                <CoinFace side={coinSide} />
              ) : (
                <View
                  style={{
                    position: 'absolute',
                    left: 5,
                    top: 5,
                    right: 5,
                    bottom: 5,
                    borderRadius: 67,
                    borderWidth: 3,
                    borderColor: '#FFF3B0',
                    backgroundColor: '#D69A2E',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backfaceVisibility: 'hidden',
                  }}
                >
                  <AppText variant="title" style={{ color: '#50330B' }}>?</AppText>
                </View>
              )}
            </Animated.View>
          </Animated.View>
          <AppText variant="title" style={{ marginTop: 28, textAlign: 'center', color: '#FFFFFF' }}>
            {coinFlipping ? 'Flipping…' : coinSide ? `It landed on ${coinSide}.` : ''}
          </AppText>
          <AppText variant="caption" style={{ marginTop: 8, textAlign: 'center', color: '#D7D7D7' }}>
            Tap anywhere to continue
          </AppText>
        </Pressable>
      </Modal>
    </>
  );
}
