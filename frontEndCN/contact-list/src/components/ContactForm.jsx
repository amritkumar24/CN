import React, { useState } from "react";

function ContactForm({ contact, isWorking, isSaving, onSave, onCancel }) {
  // Use the existing contact's details when editing.
  const [fields, setFields] = useState({
    name: contact ? contact.name : "",
    email: contact ? contact.email : "",
    phone: contact ? contact.phone : "",
    companyName: contact ? contact.company.name : "",
  });

  const [error, setError] = useState("");

  // Update the field that the user is typing in.
  function handleChange(event) {
    const fieldName = event.target.name;
    const fieldValue = event.target.value;

    setFields({
      ...fields,
      [fieldName]: fieldValue,
    });

    setError("");
  }

  // Check the form and save the contact.
  async function handleSubmit(event) {
    event.preventDefault();

    const name = fields.name.trim();
    const email = fields.email.trim();
    const phone = fields.phone.trim();
    const companyName = fields.companyName.trim();

    // Make sure all four fields have a value.
    if (!name || !email || !phone || !companyName) {
      setError("Please fill in all four fields.");
      return;
    }

    // Check the basic email format.
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    const contactDetails = {
      name: name,
      email: email,
      phone: phone,
      company: {
        name: companyName,
      },
    };

    try {
      setError("");
      await onSave(contactDetails);
    } catch {
      if (contact) {
        setError("Could not update the contact. Please try again.");
      } else {
        setError("Could not add the contact. Please try again.");
      }
    }
  }

  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit}
      aria-labelledby="form-heading"
      noValidate
    >
      <h2 id="form-heading">
        {contact ? "Edit Contact" : "Add Contact"}
      </h2>

      {/* Fields for contact information */}
      <div className="form-fields">
        <label>
          Name
          <input
            name="name"
            value={fields.name}
            onChange={handleChange}
            disabled={isWorking}
            required
            autoFocus
          />
        </label>

        <label>
          Email
          <input
            name="email"
            type="email"
            value={fields.email}
            onChange={handleChange}
            disabled={isWorking}
            required
          />
        </label>

        <label>
          Phone
          <input
            name="phone"
            type="tel"
            value={fields.phone}
            onChange={handleChange}
            disabled={isWorking}
            required
          />
        </label>

        <label>
          Company Name
          <input
            name="companyName"
            value={fields.companyName}
            onChange={handleChange}
            disabled={isWorking}
            required
          />
        </label>
      </div>

      {/* Show an error when validation or saving fails */}
      {error && (
        <p className="error form-error" role="alert">
          {error}
        </p>
      )}

      {/* Save the contact or close the form */}
      <div className="form-actions">
        <button
          className="button button-primary"
          type="submit"
          disabled={isWorking}
        >
          {isSaving ? "Saving…" : contact ? "Save Changes" : "Add Contact"}
        </button>

        <button
          className="button button-edit"
          type="button"
          onClick={onCancel}
          disabled={isWorking}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ContactForm;