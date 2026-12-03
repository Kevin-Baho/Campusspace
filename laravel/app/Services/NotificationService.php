<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Support\Facades\Cache;

class NotificationService
{
    public function send(int $userId, string $type, string $title, ?string $message = null, ?int $bookingId = null): Notification
    {
        $notif = Notification::create([
            'user_id' => $userId, 'type' => $type, 'title' => $title,
            'message' => $message, 'booking_id' => $bookingId,
        ]);
        Cache::forget("unread_notif_count_{$userId}");
        return $notif;
    }

    public function forBooking(Booking $b, string $type, string $title, ?string $message = null): Notification
    {
        return $this->send($b->user_id, $type, $title, $message, $b->id);
    }

    public function notifyAdmins(string $type, string $title, ?string $message = null, ?int $bookingId = null): void
    {
        $adminIds = User::where('role', 'admin')->pluck('id');
        foreach ($adminIds as $adminId) {
            $this->send($adminId, $type, $title, $message, $bookingId);
        }
    }
}
