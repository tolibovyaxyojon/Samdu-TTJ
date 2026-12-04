/**
 * Bo'sh joylarni avtomatik aniqlash moduli (20-variant modernizatsiya qismi).
 * Alohida modul sifatida yozilgan — keyingi bosqichda Microservice / Serverless REST API
 * ko'rinishiga o'tkazish uchun tayyor mantiq.
 */
const VacancyService = {
  calculateRoomVacancies(rooms, allocations) {
    return rooms.map((room) => {
      const occupied = allocations.filter((a) => a.roomId === room.id).length;
      const freeSeats = Math.max(0, room.capacity - occupied);
      const occupancyRate = room.capacity > 0 ? Math.round((occupied / room.capacity) * 100) : 100;

      return {
        ...room,
        occupied,
        freeSeats,
        occupancyRate,
        isAvailable: freeSeats > 0,
      };
    });
  },

  findBestRoom(rooms, allocations, preferredFloor = "any") {
    let analyzed = this.calculateRoomVacancies(rooms, allocations).filter((r) => r.freeSeats > 0);

    if (preferredFloor !== "any") {
      const floorMatches = analyzed.filter((r) => String(r.floor) === String(preferredFloor));
      if (floorMatches.length > 0) {
        analyzed = floorMatches;
      }
    }

    // Eng ko'p bo'sh o'rni bor xonani birinchi o'ringa qo'yamiz
    analyzed.sort((a, b) => b.freeSeats - a.freeSeats || a.number.localeCompare(b.number));
    return analyzed.length > 0 ? analyzed[0] : null;
  },
};
