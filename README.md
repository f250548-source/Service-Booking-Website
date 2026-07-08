# Booking & Feedback System

A full-stack appointment booking website for businesses. It has a modern dark look using black, gold, and yellow colors.

## 👥 User Roles & Features

* **Admin Dashboard:** Displays business stats (total bookings, revenue, pending tasks), a form to create employee accounts, and a tool to add or delete services.
* **Staff Panel:** Allows employees to see upcoming appointments and change their status (Confirm, Cancel, or Mark Complete).
* **Customer Portal:** Allows users to pick a service, select a date and time slot, and view their booked appointments.

## 🧠 AI Review Sorting

* **Automated Feedback:** When a customer leaves a review, the backend sends the text to the Google Gemini API.
* **Smart Filtering:** The AI reads the comment and tags it as positive or negative. The Admin dashboard then automatically puts the review into the correct positive or negative list for easy reading.

## 🛠️ Tech Stack

* **Frontend:** React, Tailwind CSS, Axios
* **Backend:** Node.js, Express API
* **Database:** MongoDB, Mongoose
* **AI Integration:** Google GenAI SDK (Gemini-2.5-Flash)
