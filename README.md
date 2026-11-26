<<<<<<< HEAD
# Development of a Digital Stopwatch Using Logic Gates
### College Micro Project — Milestone 2: Core Module Implementation & Prototyping

---

## 🔬 Project Overview
A futuristic, interactive 3D engineering website demonstrating the physical electronic implementation and logic architecture of a **Digital Stopwatch Designed Using Logic Gates**.

Built to simulate and showcase the complete hardware pipeline:
$$\text{NE555 CLOCK} \longrightarrow \text{CD4011 CONTROL LATCH} \longrightarrow \text{CD4518 SECONDS} \longrightarrow \text{CD4518 MINUTES} \longrightarrow \text{CD4511 DRIVERS} \longrightarrow \text{7-SEGMENT DISPLAY}$$

---

## 👥 Project Team & Submission Details

- **Project Title:** Development of a Digital Stopwatch Using Logic Gates
- **Milestone:** Milestone 2 – Core Module Implementation & Prototyping
- **Submitted By:**
  - **Abhay Singh Tomar** — `BTMC26O1003`
  - **Abhinav Kumar Dwivedi** — `BTMC26O1004`
- **Submitted To:**
  - **Dr. Dheeraj Kumar Dixit**
  - Department of Electronics & Communication Engineering

---

## ⚡ Key Interactive Modules & Features

1. **Cinematic 3D Hero Section:**
   - 3D floating digital stopwatch with live synchronized LED digits.
   - Rotating circuit board with copper traces, solder pads, and vias.
   - Orbiting CMOS/TTL IC packages (NE555, CD4518, CD4081, CD4011, CD4511).
   - Mouse parallax camera tilting and electric blue energy particles.

2. **Interactive 3D Stopwatch (Core):**
   - 3D stopwatch with clickable 3D pushbuttons (Start, Stop, Reset).
   - Four-digit MM:SS common-cathode 7-segment physical LED display with realistic bloom and ghosting.
   - Start, Stop, Resume, Master Reset, Speed Multipliers (1x, 5x, 10x, 60x fast-forward), and Single Clock Step mode.
   - Drift-free timestamp delta timer with 00:00 to 59:59 rollover.
   - Real-time logic gate telemetry with binary BCD bit readouts.

3. **Animated System Architecture:**
   - Interactive 6-stage signal pipeline.
   - Hover and click any stage to open the live silicon inspector modal.

4. **3D Electronics Lab (Components):**
   - Interactive 360° 3D models of:
     - NE555 Timer (DIP-8)
     - CD4518 Dual BCD Up-Counter (DIP-16)
     - CD4081 Quad 2-Input AND Gate (DIP-14)
     - CD4011 Quad 2-Input NAND Gate (DIP-14)
     - CD4511 BCD-to-7-Segment Decoder (DIP-16)
     - Common-Cathode 7-Segment Displays
     - Metal film resistors, electrolytic capacitors, pushbuttons.
   - Complete pinout diagrams and engineering data sheet specifications.

5. **555 Clock Generation & Oscilloscope Simulation:**
   - Interactive 555 astable multivibrator circuit.
   - Live Tektronix-style oscilloscope rendering output square wave ($V_{out}$) and capacitor charge/discharge ramp ($V_C$).
   - Dynamic formula evaluation: $f = \frac{1.44}{(R_1 + 2 R_2) \times C}$.
   - Interactive sliders for $R_1$ (1 kΩ), $R_2$ (68 kΩ), and $C$ (10 µF) with real-time recalculation.

6. **CD4518 BCD Counter Animation:**
   - Modulo-10 units and Modulo-6 tens counter cascade.
   - Live binary bit lamps ($Q_3, Q_2, Q_1, Q_0$) for all 4 digits.
   - CD4081 AND gate detecting $Q_2 = 1 \ \& \ Q_1 = 1 \implies 0110_2 = 6$ to reset tens and propagate minute carry.
   - One-click test jump buttons: "Jump to 00:58" and "Jump to 59:58".

7. **Start / Stop / Reset Control Logic (NAND SR Latch):**
   - CD4011 cross-coupled NAND gates forming a debounced bistable flip-flop.
   - Gate 3 clock gating visualization with live active logic line colors.
   - Dynamic truth table highlighting active state.

8. **Giant 7-Segment Display & CD4511 Decoder:**
   - Interactive 7-segment display with segments a, b, c, d, e, f, g + DP.
   - Digit selector (0 to 9) and segment click inspector.
   - CD4511 conversion truth table mapping 4-bit BCD to active-high segment lines.

9. **3D Conceptual Breadboard Prototype:**
   - Realistic 3D virtual breadboard with dual power rails (+5V / GND), DIP ICs, curved jumper wires, and display units.
   - Interactive layer filter controls: All Elements, Power Rails, IC Logic, Jumper Wires.

10. **Testing and Results Suite:**
    - 8 comprehensive test cases with automated test execution bench and progress tracking:
      1. Master Clock Frequency & Duty Cycle
      2. Monotonic Seconds Counting (00 → 59)
      3. Minute Carry Pulse Propagation (00:59 → 01:00)
      4. System Overflow Rollover (59:59 → 00:00)
      5. Stop Control & Clock Gating Freeze
      6. Start / Resume Verification
      7. Master Asynchronous Reset (Clear to 00:00)
      8. CD4511 BCD-to-7-Segment Decoding Accuracy

---

## 🚀 How to Run the Website

### Direct Browser Opening:
Double-click [index.html](file:///g:/ABINAV/index.html) or open it in any modern web browser (Google Chrome, Microsoft Edge, Mozilla Firefox). All dependencies (Three.js, OrbitControls, FontAwesome) are included locally in the `vendor/` directory, so it works completely **offline** without requiring an active internet connection.

### Local Web Server (Optional):
You can run a local server using Python or Node.js:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve .
```
Then navigate to `http://localhost:8000` in your web browser.
=======
# Digital_Stopwatch
Developed by:Pawan   Role: Freelance Web Developer   Project: Digital Stopwatch Using Logic Gates  This project was developed as a freelance development assignment, focusing on digital electronics, logic gates, counter circuits, and interactive visualization. © 2026 Pawan | Freelance Web Developer
>>>>>>> 0db924a0d4f5f9e599a3df80b21cfdd9fb1032be
