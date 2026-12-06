/* Telefon uygulamasının yerel bağlantıları. scripts/hazirla.mjs bunu www/native.js olarak paketler.
   Tarayıcıda bu dosya yoktur; uygulama yine çalışır (bildirimler yalnızca uygulama açıkken sesli uyarı olur). */
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { LocalNotifications } from '@capacitor/local-notifications';

if (Capacitor.isNativePlatform()) {
  // Günlük hatırlatma ve yoğun tekrar okumaları, uygulama kapalıyken de telefonun bildirimi olarak gelir.
  window.SIRALI_LN = LocalNotifications;
  // Geri tuşu: açık bir pencere varsa önce onu kapatır, başka bir bölümdeyse Bugün'e döner, yoksa uygulamadan çıkar.
  App.addListener('backButton', () => {
    if (window.siraliBack && window.siraliBack()) return;
    App.exitApp();
  });
  // Uygulama arka plana geçerken kayıtları hemen yaz.
  App.addListener('pause', () => {
    if (window.siraliSave) window.siraliSave();
  });
  // Geri gelince (ya da bildirime dokununca) günün listesini ve bildirimleri yenile.
  App.addListener('resume', () => {
    if (window.siraliResume) window.siraliResume();
  });
  LocalNotifications.addListener('localNotificationActionPerformed', () => {
    if (window.siraliResume) window.siraliResume();
  });
}

window.SIRALI_NATIVE = { isNative: Capacitor.isNativePlatform(), platform: Capacitor.getPlatform() };
