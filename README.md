# DormCraft — AI Dorm Stylist & Roommate Planner Prototype

A full-stack prototype designed for college dorm planning, aesthetic styling, roommate collaboration, and interactive 3D layout simulation. Starting with **Bentley University, Nathan R. Miller Hall** and architected to scale to any university and residence hall nationwide.

---

## 🌟 Key Features Built

### 1. Campus, Hall & Room Blueprint Loader
* **University Selector:** Bentley University (active architectural specs) with expandable framework for Harvard, BU, Northeastern, NYU, etc.
* **Residence Hall:** Nathan R. Miller Hall (First-year traditional dorm, paired with Slade Hall).
* **Room Specifications:** Standard Double (12' × 16' = 192 sq ft, 8.5' ceiling height).
* **Bentley University Housing Rules Pre-loaded:**
  * Maximum microwave wattage: ≤ 700W
  * Maximum mini-refrigerator size: ≤ 3.2 cu ft (Energy Star certified)
  * Bed clearance & lofting guidelines
  * Wall hangings: 3M Command strips only (no nails or wall damage)
  * No open flames, hot plates, or candles

### 2. Roommate Setup & Collaboration
* Living Solo (Single room) vs. Living with Roommates toggle.
* Roommate management: Add roommates with Bentley email, Bed assignment (Bed A vs Bed B), and co-planning roles (*Design Lead*, *Appliances & Tech Lead*, etc.).
* Shareable invite link generator to invite roommates directly to the project.

### 3. "Style Match" Roommate Aesthetic Consensus
* 5 Curated dorm aesthetics with moodboards, color palette chips, and descriptions:
  * **Warm Sage & Japandi Minimalist**
  * **Modern Tech & Lo-Fi Lounge**
  * **New England Coastal Breeze**
  * **Warm Bohemian & Terracotta**
  * **Dark Academia & Library Study**
* **Affinity Match Engine:** Simulates roommate voting (*Love*, *Like*, *Pass*) to calculate shared compatibility score (e.g., 96% Match!) and prevent aesthetic clashes.

### 4. Duplicate Purchase Prevention & Shared Budget
* **Pre-Owned Inventory Checklist:** Students mark what they already own (Microwave, Mini-Fridge, Keurig, Bedding, Iron, TV, Lamps) and designate who brings what, saving hundreds of dollars.
* **Shared Budget Tracker:** Interactive budget slider ($300 to $2,000) displaying total cost, per-person contribution, savings from pre-owned items, and remaining cushion.

### 5. Curated Amazon Shopping List & Custom Link Importer
* Intelligent product recommendations tailored to Miller Hall's exact physical dimensions and campus regulations.
* Amazon direct links, ratings, prices, and dorm compliance badges.
* Claim item functionality (*Split 50/50*, *Paid by Alex*, *Paid by Jordan*).
* "Add Any Amazon Link" modal to paste custom products.

### 6. Interactive 3D Room Visualizer & 2D Floor Plan Map
* **3D Dollhouse View (Three.js):**
  * Real-scale 12ft × 16ft room boundary with hardwood flooring, North wall window looking onto Bentley campus greens, radiator, built-in closets, and door swing clearance.
  * OrbitControls: Smooth 360° rotation, pan, and zoom.
  * Interactive raycasting: Click any furniture item to select it.
  * Transformation controls: Rotate 90°, D-pad nudge, or click-to-reposition.
* **2D Architectural Floor Plan:** Top-down orthographic map with 1-foot measurement grid.
* **Camera & Layout Presets:**
  * *Default Miller Hall Layout*
  * *Lofted Beds (frees up 45+ sq ft of floor space!)*
  * *Window Desks Layout*

### 7. AI Stylist & Room Planner Chatbot
* Conversational assistant integrated directly into the room scene.
* **Direct 3D Action Execution:**
  * *"Loft the beds to maximize floor space"* → Elevates beds and slides desks underneath in real-time.
  * *"Add a mini fridge near the north wall"* → Spawns 3D fridge and adds to shopping list.
  * *"Move desks by the window"* → Repositions desks overlooking the campus view.
  * *"Switch theme to Modern Tech & Lo-Fi"* → Updates bedding, rug, and lighting shaders.
  * *"What is our budget status?"* → Summarizes cart total and remaining budget.
  * *"Are candles allowed in Miller Hall?"* → Cites Bentley University fire safety code.

---

## 🚀 Running the Prototype Locally

The prototype is currently running on:
```bash
http://localhost:5173/
```
To run again in the terminal:
```bash
npm run dev
```
To build production bundle:
```bash
npm run build
```
