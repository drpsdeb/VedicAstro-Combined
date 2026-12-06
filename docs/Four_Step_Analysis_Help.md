# KP 4-Step Significator Analysis Guide

This document explains the principles, logic, and interface details of the **Four-Step Analysis** screen in the VedicAstro-Combined application.

---

## 1. Introduction to 4-Step Significator Analysis
In Krishnamurti Paddhati (KP) Astrology, the **4-Step Analysis** is a refined, structured methodology used to analyze the potential, strength, and final outcome of any planet's promise in a natal or horary chart. 

While general significators list the houses a planet connects to, the 4-Step Analysis breaks down these significations into four structural levels of validation. Each level represents a different stage of manifestation.

---

## 2. The Four Steps Explained
When you select a planet (e.g., the Sun) on the sidebar, the system calculates its 4-step hierarchy as follows:

```mermaid
graph TD
    A[Step 1: The Planet Itself] -->|Acts through Nakshatra| B[Step 2: Star Lord of Planet]
    A -->|Refined by Sub-Division| C[Step 3: Sub-Lord of Planet]
    C -->|Validated through Nakshatra| D[Step 4: Star Lord of Sub-Lord]
```

### Step 1: Planet Itself (The Initiator)
*   **Description:** The source planet under inspection.
*   **Role:** Represents the source of the query or action. It initiates the event.
*   **Significations:** Signifies the house it occupies and the houses it rules (owns).

### Step 2: Star Lord of the Planet (The Promise & Potential)
*   **Description:** The Nakshatra Lord (Star Lord) of the planet selected in Step 1.
*   **Role:** In KP Astrology, a planet gives results according to its Star Lord. The Star Lord indicates the *nature, quality, potential,* and *strength* of the event's promise.
*   **Significations:** Signifies the house occupied and houses ruled by the Star Lord.

### Step 3: Sub-Lord of the Planet (The Decision Maker / Verdict)
*   **Description:** The Sub-Lord of the planet selected in Step 1.
*   **Role:** The Sub-Lord determines the *final outcome* (Yes or No) of the query. While the Star Lord promises the event, the Sub-Lord decides if it will actually materialize or be denied.
*   **Significations:** Signifies the house occupied and houses ruled by the Sub-Lord.

### Step 4: Star Lord of the Sub-Lord (The Environment / Feedback)
*   **Description:** The Star Lord of the planet identified in Step 3.
*   **Role:** Provides the *final feedback, environment, and background support* of the outcome. It acts as the final validator of the Sub-Lord's decision.
*   **Significations:** Signifies the house occupied and houses ruled by the Sub-Lord's Star Lord.

---

## 3. How to Read the 4-Step Cards
Each card in the analysis timeline displays the following details for the planet active at that level:

1.  **Occupies House:** The specific Placidus house cusp where the planet is physically positioned in the chart.
2.  **Rules Houses:** The houses governed by the zodiac sign(s) owned by this planet. (Note: Rahu and Ketu do not own signs and will display *None*).
3.  **Star / Sub Lord:** The active Nakshatra Lord (Star) and Sub-Lord for this planet's longitude.
4.  **Sign Lord / Longitude:** The ruler of the Zodiac Sign where the planet resides, along with its exact absolute longitude (0°–360°).

---

## 4. Practical Application in Event Prediction
To judge if an event (e.g., job promotion) will occur during a planet's period:
1.  **Check Step 2 (Star Lord):** Does it signify the houses representing the event (e.g., 2, 6, 10, 11)? If yes, the event is promised.
2.  **Check Step 3 (Sub-Lord):** Does it signify the promised houses (favorable) or the negating houses (unfavorable)? If it signifies negating houses (e.g., 5, 8, 12), it denies the event, despite a positive Step 2.
3.  **Check Step 4 (Step 3's Star Lord):** Does it confirm the outcome or introduce obstacles/support?
