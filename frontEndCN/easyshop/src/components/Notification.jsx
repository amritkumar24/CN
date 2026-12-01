function Notification({ notification, close }) {
  // Do not show anything if there is no notification.
  if (!notification) {
    return null;
  }

  const { message, type } = notification;

  return (
    <div className={"notification " + type}>
      {/* Show the message with the appropriate role */}
      <span role={type === "error" ? "alert" : "status"}>
        {message}
      </span>

      {/* Close the notification */}
      <button
        type="button"
        className="close-button"
        aria-label="Dismiss notification"
        onClick={close}
      >
        ×
      </button>
    </div>
  );
}

export default Notification;