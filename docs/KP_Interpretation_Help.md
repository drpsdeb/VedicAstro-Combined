# Krishnamurti Paddhati (KP) Event Interpretation Guide

This document explains the principles, logic, and user interface details of the **KP Interpretation** screen in the VedicAstro-Combined application.

---

## 1. Overview of KP Astrology Principles
Krishnamurti Paddhati (KP) is a highly precise system of Indian astrology formulated by Prof. K.S. Krishnamurti. Unlike traditional Vedic astrology, KP focuses on:
*   **Placidus House Division:** High-precision cusp boundaries instead of whole-sign houses.
*   **Star Lords and Sub-Lords:** A planet's placement is analyzed through the planet ruling its Nakshatra (Star Lord) and the sub-division of that Nakshatra (Sub-Lord). In KP, the **Sub-Lord** is the final decider of whether a house promise manifests.
*   **House Significators:** A planet becomes a significator of a house based on 4 key levels of strength:
    *   **Level A:** Planets in the star of a planet occupying the house.
    *   **Level B:** Planets occupying the house.
    *   **Level C:** Planets in the star of the owner of the house.
    *   **Level D:** Planets owning the house.

---

## 2. Event Promise Evaluation Logic
To determine if a life event (e.g., marriage, promotion, foreign travel) will occur, the interpreter performs the following automated steps:

1.  **Identify Governing Cusp:** Locate the primary house representing the event (e.g., Marriage Cusp 7, Child Birth Cusp 5, Income Cusp 11/1).
2.  **Find Cusp Sub-Lord:** Get the planet ruling the sub-division of the governing cusp's longitude.
3.  **Scan Houses Signified by Cusp Sub-Lord:** Retrieve the list of houses that the Cusp Sub-Lord signifies in this specific birth chart.
4.  **Verdict Check (YES / NO):**
    *   **YES:** The Cusp Sub-Lord signifies all of the **Primary Promised Houses** (or supporting houses, depending on the event rule) and passes any special conditions.
    *   **NO:** The Cusp Sub-Lord does not signify the required houses, or fails a critical condition check.

---

## 3. The Astrological Significator Matrix
The evaluation breakdown displays three columns representing how the Cusp Sub-Lord interacts with different houses:

### A. Primary Promised Houses (Emerald Column)
*   **Definition:** The core houses required for the event to happen.
*   **Verification:** Shows **Signified** (green) if the Cusp Sub-Lord is a significator for this house, or **Not Signified** (gray) if it isn't.
*   **Rule:** Typically, all primary houses must be signified for a standard "YES" verdict.

### B. Supporting Houses (Blue Column)
*   **Definition:** Houses that support, facilitate, or improve the outcome of the event.
*   **Impact:** Signifying these houses adds positive potential and increases the likelihood/strength of the event's manifestation.

### C. Negating & Obstacle Houses (Rose Column)
*   **Definition:** Houses that represent the negation, loss, or opposition to the event (historically, the 12th house from the event houses).
*   *Examples:* Cusp 6 negates Cusp 7 (marriage/partnership), Cusp 12 negates Cusp 1 (health/vitality), Cusp 8/12 represents obstacles in career.
*   **Impact:** Strong signification of negating houses can delay, block, or completely cancel the event, even if primary houses are active.

---

## 4. Specific Event Rule Matrix Reference
The default rules are stored in `src/utils/kpRules.json` and are categorized as follows:

| Category | Event / Query | Governing Cusp | Primary Houses | Supporting Houses | Negating Houses | Special Conditions |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Income & Career** | Income from Personal Efforts | 1 | 1 | 2, 6, 11 | 5, 8, 12 | - |
| | Career Promotion | 11 | 2, 6, 10, 11 | - | 5, 8, 12 | - |
| | Business Success | 10 | 2, 7, 10, 11 | - | 5, 8, 12 | - |
| **Marriage** | Marriage Promise | 7 | 2, 7, 11 | - | 1, 6, 10 | Venus connection |
| | Separation/Divorce | 7 | 1, 6, 10 | - | 2, 7, 11 | - |
| **Child Birth** | Child Birth Promise | 5 | 2, 5, 11 | - | 1, 4, 10 | Fruitful/Barren sign checks, Jupiter connection |
| **Travel & Journeys** | Foreign Travel | 12 | 3, 9, 12 | - | 4 | Watery signs |
| | Settlement Abroad | 12 | 4, 9, 12 | - | 3 | Watery signs |
| **Property** | Purchase of Property | 4 | 4, 11, 12 | 9 | 3 | Mars connection |
| **Health / Diff** | Recovery from Illness | 1 | 1, 5, 11 | - | 6, 8, 12 | Badhaka/Maraka checks |

---

## 5. Special Astrological Condition Checks
Certain events have specific constraints that modify the raw house checks:
*   **Required Planets Check:** For example, Marriage rules check if the cusp sub-lord or its star lord is or connects to **Venus** (the natural significator of marriage). Child Birth checks for **Jupiter**.
*   **Fruitful / Barren Sign Checks:** Checks if the cusp sub-lord is placed in a barren sign (*Aries, Gemini, Leo, Virgo*) which can impede fertility or growth.
*   **Watery Sign Check:** Checks if the Sun/Moon reside in watery signs (*Cancer, Scorpio, Pisces*) to confirm sea journeys or long-distance travel.
*   **Maraka & Badhaka Check:** Dynamically calculated based on the Lagna (Ascendant) sign. Movable signs have Badhaka at Cusp 11, Fixed at Cusp 9, and Common/Dual at Cusp 7. Maraka houses are always 2 and 7. These are checked as critical obstacles in health evaluations.

---

## 6. How to Use the KP Interpretation Screen
1.  **Select Event Category:** Choose from major categories like *Income & Career*, *Marriage & Relationships*, *Child Birth*, etc.
2.  **Select Specific Query / Matter:** Choose the specific event aspect you wish to verify.
3.  **Click "Evaluate Event":** The system queries the active birth profile's high-precision house cusps and planet significators, and processes them through the rule interpreter.
4.  **Analyze the Output:**
    *   Check the **Verdict Badge** (YES / NO) to see if the event is promised.
    *   Review the **Governing Cusp** and its **Sub-Lord** in the summary card.
    *   Examine the **Astrological Significator Matrix** to see exactly which houses are signified and which planets act as significators.
    *   Inspect any **Special Astrological Conditions** to see if they passed or failed.
