"use strict";

async function openBooking(id) {
  if (!enterNeeded()) return;
  const space = spaces[Number(id)];
  if (!space) return;

  const account = player();
  let picker;
  try {
    picker = await import("./vendor/pardis/pardis-jalali-datepicker.js");
  } catch (error) {
    console.error(error);
    if (route() === "lounge") notify("تقویم باز نشد. دوباره امتحان کن.");
    return;
  }
  if (route() !== "lounge" || account !== player()) return;

  const today = new Date();
  const initial = new Date(today.getTime() + 3600000);
  const toJalali = (day) =>
    picker.JalaaliUtil.toJalaali(day.getFullYear(), day.getMonth() + 1, day.getDate());
  const minimum = toJalali(today);
  const selected = toJalali(initial);

  modal(renderTemplate("dialogs/book.html", { id, space, time: initial.toTimeString().slice(0, 5) }));
  const pane = $("#dialog .booking-pane");
  const form = pane.querySelector("form");
  const dateInput = form.elements.bookingDate;
  const dateLabel = pane.querySelector(".booking-selected-date");

  // Display Jalali dates while keeping the existing Gregorian timestamp format in storage.
  const calendar = new picker.PardisDatepicker(pane.querySelector(".booking-calendar"), {
    inline: true,
    locale: "fa-IR",
    calendar: "jalali",
    minDate: { year: minimum.jy, month: minimum.jm, day: minimum.jd },
    initialYear: selected.jy,
    initialMonth: selected.jm,
    onChange({ iso, jalali }) {
      dateInput.value = iso;
      const year = jalali.year.toLocaleString("fa-IR", { useGrouping: false });
      dateLabel.textContent = `${fa(jalali.day)} ${jalali.monthName} ${year}`;
      showBookingError(form);
    },
    onClear() {
      dateInput.value = "";
      dateLabel.textContent = "هنوز روزی انتخاب نکردی";
      showBookingError(form);
    },
  });
  calendar.setValue(selected.jy, selected.jm, selected.jd);
  form.addEventListener("input", () => showBookingError(form));
}

function showBookingError(form, message = "") {
  const error = form.querySelector(".booking-error");
  error.textContent = message;
  error.hidden = !message;
}

function submitBooking(form, account, id, values) {
  if (!values.bookingDate) return showBookingError(form, "اول یه روز از تقویم انتخاب کن.");

  const at = new Date(`${values.bookingDate}T${values.bookingTime}`).getTime();
  if (!Number.isFinite(at) || at < now())
    return showBookingError(form, "یه روز و ساعت بعد از الان انتخاب کن.");

  const hours = Number(values.hours);
  if (!Number.isInteger(hours) || hours < 1 || hours > 12)
    return showBookingError(form, "مدت بازی باید بین ۱ تا ۱۲ ساعت باشه.");

  if (account.bookings.some((booking) => booking.space === id && Math.abs(booking.at - at) < 3600000))
    return showBookingError(form, "قبلاً برای این ساعت رزرو کردی.");

  mutate(account, () => {
    account.bookings.push({ space: id, at, hours });
    log(account, "رزرو آزمایشی " + spaces[Number(id)][1]);
  });
  updateAfter();
  notify("رزرو آزمایشی ثبت شد.");
}
