import React from "react";

function ContactCard({ contact, isWorking, onEdit, onDelete }) {
  // Get the first letter of the first two words in the name.
  const nameParts = contact.name.trim().split(/\s+/);
  let initials = nameParts[0][0];

  if (nameParts.length > 1) {
    initials += nameParts[1][0];
  }

  initials = initials.toUpperCase();

  return (
    <article className="contact-card">
      {/* Show the contact's initials and name */}
      <div className="card-heading">
        <span className="initials" aria-hidden="true">
          {initials}
        </span>
        <h3>{contact.name}</h3>
      </div>

      {/* Show the contact's details */}
      <dl className="contact-details">
        <div>
          <dt>Email</dt>
          <dd>{contact.email}</dd>
        </div>

        <div>
          <dt>Phone</dt>
          <dd>{contact.phone}</dd>
        </div>

        <div>
          <dt>Company</dt>
          <dd>{contact.company.name}</dd>
        </div>
      </dl>

      {/* Edit and delete the selected contact */}
      <div className="card-actions">
        <button
          className="button button-edit"
          aria-label={`Edit ${contact.name}`}
          onClick={() => onEdit(contact)}
          disabled={isWorking}
        >
          Edit
        </button>

        <button
          className="button button-delete"
          aria-label={`Delete ${contact.name}`}
          onClick={() => onDelete(contact)}
          disabled={isWorking}
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default ContactCard;