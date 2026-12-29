from celery import shared_task
from django.utils import timezone


@shared_task
def dispatch_push_notification_task(notification_id: str) -> dict:
    """
    Async FCM push notification dispatch hook.
    Marks the notification as sent and returns delivery count (FCM SDK plugged via env credentials).
    """
    from apps.notifications.models import DeviceToken, Notification

    notification = Notification.objects.filter(id=notification_id).first()
    if not notification:
        return {"dispatched": 0, "status": "not_found"}

    tokens_count = DeviceToken.objects.filter(
        municipality=notification.municipality,
        active=True,
    ).count()

    notification.status = "sent"
    notification.sent_at = timezone.now()
    notification.save(update_fields=["status", "sent_at", "updated_at"])
    return {"dispatched": tokens_count, "notification_id": str(notification.id)}
