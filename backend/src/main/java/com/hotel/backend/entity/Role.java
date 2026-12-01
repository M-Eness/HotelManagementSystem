package com.hotel.backend.entity;

/** Kullanıcı rolleri. Spring Security'de "ROLE_" önekiyle yetkiye dönüştürülecek. */
public enum Role {
    GUEST,          // Misafir: rezervasyon yapar, yorum yazar
    RECEPTIONIST,   // Resepsiyon: check-in / check-out, ek hizmet ekleme
    ADMIN           // Yönetici: tüm CRUD işlemleri
}
