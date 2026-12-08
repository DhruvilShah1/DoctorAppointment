import React, { useState } from "react";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  Bell,
  X,
  ArrowRight,
  Stethoscope,
  UserRound,
} from "lucide-react";

const notifications = [
  {
    id: 1,
    title: "Upcoming Appointment",
    message:
      "Your appointment with Dr. Sarah Wilson is starting soon.",
    time: "Today, 10:30 AM",
    status: "Upcoming",
    icon: CalendarDays,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    id: 2,
    title: "You're Almost There",
    message: "Only 2 patients are ahead of you in the queue.",
    time: "5 min ago",
    status: "Queue",
    icon: Clock3,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
  {
    id: 3,
    title: "Queue Updated",
    message:
      "You are now number 3 in the doctor's queue.",
    time: "10 min ago",
    status: "Queue",
    icon: Clock3,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
  {
    id: 4,
    title: "Appointment Confirmed",
    message:
      "Your appointment with Dr. Emily Johnson has been confirmed.",
    time: "30 min ago",
    status: "Confirmed",
    icon: CheckCircle2,
    iconBg: "bg-violet-50",
    iconColor: "text-violet-600",
  },
  {
    id: 5,
    title: "Appointment Completed",
    message:
      "Your appointment with Dr. Michael Smith has been completed.",
    time: "1 hour ago",
    status: "Completed",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    id: 6,
    title: "Prescription Ready",
    message:
      "Your prescription from Dr. Michael Smith is ready.",
    time: "2 hours ago",
    status: "Ready",
    icon: CheckCircle2,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
];

const UserNotification = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* =========================
          NOTIFICATION BUTTON
      ========================== */}
      <button
        onClick={() => setOpen(true)}
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-all duration-300 hover:scale-105 hover:bg-gray-50 hover:shadow-md"
      >
        <Bell size={20} />

        {/* Notification Count */}
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-blue-600 px-1 text-[10px] font-bold text-white">
          {notifications.length}
        </span>
      </button>

      {/* =========================
          POPUP
      ========================== */}
      {open && (
        <div
          className="fixed inset-0 z-[999]"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="
              absolute right-6 top-20
              flex w-[390px]
              max-w-[calc(100vw-32px)]
              flex-col
              overflow-hidden
              rounded-[26px]
              border border-gray-200
              bg-white
              shadow-[0_20px_60px_rgba(15,23,42,0.16)]
            "
          >

            {/* =========================
                HEADER
            ========================== */}
            <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-5 py-4">

              <div>
                <div className="flex items-center gap-2">

                  <h2 className="text-lg font-semibold tracking-tight text-gray-900">
                    Notifications
                  </h2>

                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[10px] font-bold text-white">
                    {notifications.length}
                  </span>

                </div>

                <p className="mt-0.5 text-xs text-gray-400">
                  Stay updated with your appointments
                </p>
              </div>

              {/* Close */}
              <button
                onClick={() => setOpen(false)}
                className="
                  flex h-9 w-9 items-center justify-center
                  rounded-full
                  bg-gray-50
                  text-gray-400
                  transition
                  hover:bg-gray-100
                  hover:text-gray-700
                "
              >
                <X size={18} />
              </button>

            </div>

            {/* =========================
                SCROLLABLE NOTIFICATIONS
            ========================== */}
            <div
              className="
                max-h-[400px]
                overflow-y-auto
                p-3

                /* Hide scrollbar */
                [&::-webkit-scrollbar]:hidden
                [-ms-overflow-style:none]
                [scrollbar-width:none]
              "
            >

              {notifications.map((notification) => {

                const Icon = notification.icon;

                return (
                  <div
                    key={notification.id}
                    className="
                      group
                      relative
                      cursor-pointer
                      rounded-2xl
                      p-3.5
                      transition-all
                      duration-200
                      hover:bg-gray-50
                    "
                  >

                    {/* Unread */}
                    {notification.id === 1 && (
                      <span
                        className="
                          absolute
                          right-3
                          top-3
                          h-2
                          w-2
                          rounded-full
                          bg-blue-600
                        "
                      />
                    )}

                    <div className="flex gap-3">

                      {/* Icon */}
                      <div
                        className={`
                          flex
                          h-10
                          w-10
                          shrink-0
                          items-center
                          justify-center
                          rounded-xl
                          ${notification.iconBg}
                        `}
                      >
                        <Icon
                          size={18}
                          strokeWidth={2}
                          className={notification.iconColor}
                        />
                      </div>

                      {/* Content */}
                      <div className="min-w-0 flex-1">

                        <h3 className="pr-3 text-sm font-semibold text-gray-900">
                          {notification.title}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {notification.message}
                        </p>

                        <div className="mt-2.5 flex items-center justify-between">

                          {/* Time */}
                          <div className="flex items-center gap-1 text-[11px] text-gray-400">
                            <Clock3 size={12} />
                            {notification.time}
                          </div>

                          {/* Status */}
                          <span
                            className={`
                              rounded-full
                              px-2
                              py-1
                              text-[9px]
                              font-semibold

                              ${
                                notification.status === "Upcoming"
                                  ? "bg-blue-50 text-blue-600"
                                  : notification.status === "Queue"
                                  ? "bg-orange-50 text-orange-600"
                                  : notification.status === "Confirmed"
                                  ? "bg-violet-50 text-violet-600"
                                  : "bg-emerald-50 text-emerald-600"
                              }
                            `}
                          >
                            {notification.status}
                          </span>

                        </div>

                      </div>

                    </div>

                  </div>
                );
              })}

            </div>


            {/* =========================
                FOOTER
            ========================== */}
            <button
              className="
                flex
                shrink-0
                w-full
                items-center
                justify-center
                gap-2
                border-t
                border-gray-100
                py-3.5
                text-xs
                font-semibold
                text-blue-600
                transition
                hover:bg-gray-50
              "
            >
              <Bell size={14} />
              View All Notifications
            </button>

          </div>
        </div>
      )}
    </>
  );
};

export default UserNotification;
