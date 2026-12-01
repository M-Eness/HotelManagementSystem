package com.hotel.backend.config;

import com.hotel.backend.entity.*;
import com.hotel.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Uygulama ilk açıldığında (veritabanı boşsa) demo için örnek veri ekler.
 * CommandLineRunner: Spring context hazır olduktan hemen sonra run() metodu bir kez çalışır.
 *
 * Test hesapları (şifreler sadece yerel demo içindir):
 *   admin@hotel.com      / admin123      (ADMIN)
 *   resepsiyon@hotel.com / resepsiyon123 (RECEPTIONIST)
 *   misafir@hotel.com    / misafir123    (GUEST)
 *   ayse@hotel.com       / misafir123    (GUEST)
 */
@Slf4j
@Component
@RequiredArgsConstructor   // final alanlar için constructor üretir -> constructor injection
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoomTypeRepository roomTypeRepository;
    private final RoomRepository roomRepository;
    private final ExtraRepository extraRepository;
    private final ReservationRepository reservationRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Veritabanında veri var, örnek veri eklenmedi.");
            return;
        }

        // ---- Kullanıcılar ----
        userRepository.save(new User("Sistem Yöneticisi", "admin@hotel.com",
                passwordEncoder.encode("admin123"), "05550000001", Role.ADMIN));
        userRepository.save(new User("Resepsiyon Görevlisi", "resepsiyon@hotel.com",
                passwordEncoder.encode("resepsiyon123"), "05550000002", Role.RECEPTIONIST));
        User guest = userRepository.save(new User("Mehmet Demir", "misafir@hotel.com",
                passwordEncoder.encode("misafir123"), "05550000003", Role.GUEST));
        User guest2 = userRepository.save(new User("Ayşe Yılmaz", "ayse@hotel.com",
                passwordEncoder.encode("misafir123"), "05550000004", Role.GUEST));

        // ---- Oda tipleri ----
        RoomType standard = roomTypeRepository.save(new RoomType("Standart Oda",
                "Şehir manzaralı, çift kişilik yatak, çalışma masası ve ücretsiz Wi-Fi.",
                new BigDecimal("2500.00"), 2, "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80"));
        RoomType deluxe = roomTypeRepository.save(new RoomType("Deluxe Oda",
                "Deniz manzaralı balkon, king-size yatak, minibar ve kahve makinesi.",
                new BigDecimal("3800.00"), 2, "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80"));
        RoomType family = roomTypeRepository.save(new RoomType("Aile Odası",
                "Bir çift kişilik ve iki tek kişilik yatak, geniş oturma alanı.",
                new BigDecimal("5200.00"), 4, "https://images.unsplash.com/photo-1595576508898-0ad5c879a061?auto=format&fit=crop&w=1200&q=80"));
        RoomType suite = roomTypeRepository.save(new RoomType("Suit",
                "Ayrı salon, jakuzi, panoramik deniz manzarası ve özel karşılama.",
                new BigDecimal("8500.00"), 3, "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80"));

        // ---- Odalar ----
        Room r101 = new Room("101", 1, standard);
        Room r102 = new Room("102", 1, standard);
        Room r103 = new Room("103", 1, standard);
        Room r104 = new Room("104", 1, standard);
        Room r201 = new Room("201", 2, deluxe);
        Room r202 = new Room("202", 2, deluxe);
        Room r203 = new Room("203", 2, deluxe);
        Room r301 = new Room("301", 3, family);
        Room r302 = new Room("302", 3, family);
        Room r401 = new Room("401", 4, suite);
        r104.setStatus(RoomStatus.MAINTENANCE);
        r301.setStatus(RoomStatus.OCCUPIED);
        roomRepository.saveAll(List.of(r101, r102, r103, r104, r201, r202, r203, r301, r302, r401));

        // ---- Ek hizmetler ----
        Extra breakfast = new Extra("Açık Büfe Kahvaltı", "Kişi başı, günlük açık büfe kahvaltı.", new BigDecimal("450.00"));
        Extra transfer = new Extra("Havalimanı Transferi", "Tek yön VIP araç ile transfer.", new BigDecimal("900.00"));
        Extra spa = new Extra("Spa Paketi", "60 dakika masaj ve hamam.", new BigDecimal("1200.00"));
        Extra roomService = new Extra("Oda Servisi", "7/24 odaya yemek servisi (servis ücreti).", new BigDecimal("350.00"));
        Extra laundry = new Extra("Çamaşırhane", "Yıkama ve ütü, poşet başı.", new BigDecimal("250.00"));
        Extra lateCheckout = new Extra("Geç Çıkış", "Çıkış saatini 16:00'ya uzatma.", new BigDecimal("600.00"));
        extraRepository.saveAll(List.of(breakfast, transfer, spa, roomService, laundry, lateCheckout));

        // ---- Rezervasyonlar (bugüne göre, demo senaryoları için) ----
        LocalDate today = LocalDate.now();

        // 1) Geçmiş, tamamlanmış konaklama + yorum
        Reservation past = reservation(guest, r101, today.minusDays(10), today.minusDays(7), 2);
        past.setStatus(ReservationStatus.CHECKED_OUT);
        past.setCheckedInAt(today.minusDays(10).atTime(14, 5));
        past.setCheckedOutAt(today.minusDays(7).atTime(11, 30));
        past.addExtra(new ReservationExtra(breakfast, 6));
        past.addExtra(new ReservationExtra(transfer, 1));
        reservationRepository.save(past);
        reviewRepository.save(new Review(past, 5, "Temiz oda, güler yüzlü personel. Kahvaltı çok iyiydi!"));

        // 2) Bugün giriş yapacak (resepsiyon check-in demosu)
        reservationRepository.save(reservation(guest, r201, today, today.plusDays(3), 2));

        // 3) Şu an otelde, bugün çıkış yapacak (resepsiyon check-out demosu)
        Reservation inHouse = reservation(guest2, r301, today.minusDays(2), today, 3);
        inHouse.setStatus(ReservationStatus.CHECKED_IN);
        inHouse.setCheckedInAt(LocalDateTime.now().minusDays(2));
        inHouse.addExtra(new ReservationExtra(spa, 2));
        reservationRepository.save(inHouse);

        // 4) İleri tarihli rezervasyon
        reservationRepository.save(reservation(guest2, r401, today.plusDays(14), today.plusDays(17), 2));

        log.info("Örnek veri eklendi: {} kullanıcı, {} oda tipi, {} oda, {} ek hizmet, {} rezervasyon.",
                userRepository.count(), roomTypeRepository.count(), roomRepository.count(),
                extraRepository.count(), reservationRepository.count());
    }

    /** Gece sayısı x gecelik fiyat ile toplam tutarı hesaplayıp rezervasyon nesnesi oluşturur. */
    private Reservation reservation(User user, Room room, LocalDate checkIn, LocalDate checkOut, int guests) {
        Reservation r = new Reservation();
        r.setUser(user);
        r.setRoom(room);
        r.setCheckInDate(checkIn);
        r.setCheckOutDate(checkOut);
        r.setGuestCount(guests);
        long nights = ChronoUnit.DAYS.between(checkIn, checkOut);
        r.setTotalPrice(room.getRoomType().getPricePerNight().multiply(BigDecimal.valueOf(nights)));
        return r;
    }
}
