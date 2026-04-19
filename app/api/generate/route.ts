import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { machineType, material, toolType, operationType, spindlePower, workpieceDimensions } = await req.json();

    const prompt = `You are an expert CNC machinist and manufacturing engineer with deep knowledge of toolpath strategies, feed/speed calculations, and machining optimization. Generate comprehensive CNC machine toolpath strategy and feed/speed recommendations.

**Machining Setup:**
- Machine Type: ${machineType || '3-axis CNC Router'}
- Material: ${material || 'Aluminum 6061'}
- Tool Type: ${toolType || 'Carbide end mill (3-flute)'}
- Operation Type: ${operationType || 'Roughing + Finishing'}
- Spindle Power: ${spindlePower || '2.2kW'}
- Workpiece Dimensions: ${workpieceDimensions || '200x150x30mm'}

Generate a detailed report covering:

## 1. Material Properties & Machinability
For ${material}:
- Hardness and characteristics
- Typical cutting forces
- Surface finish achievable
- Common issues and workarounds
- Recommended tooling material

## 2. Tool Selection Rationale
For ${toolType}:
- Tool geometry and specifications
- Recommended tool holder (ER collet, BT, etc.)
- RPM range for optimal performance
- Chip load recommendations
- Tool wear expectations

## 3. Feed & Speed Calculations
Provide calculated parameters:
- Recommended spindle RPM (calculated for ${material} with ${toolType})
- Feed rate (mm/min) for roughing and finishing
- Feed per tooth (chip load)
- Depth of cut (axial and radial)
- Material removal rate (MRR) in cm³/min

Table format with columns: Operation | RPM | Feed Rate | Depth of Cut | MRR

## 4. Toolpath Strategy
For ${operationType} on ${machineType}:
- Roughing strategy: climb vs conventional, step-over, step-down
- Finishing strategy: contour, helical entry, scallop height control
- Transition moves and retracts
- Lead-in/lead-out techniques
- Avoidance of air cutting

## 5. CAM Software Recommendations
- Recommended strategies in Fusion 360, FreeCAD, or similar
- Adaptive vs. constant step-over comparison
- Minimum radius for internal corners
- Collision avoidance setup

## 6. Coolant Strategy
- Flood coolant recommendation
- Mist lubrication for aluminum
- Minimum quantity lubrication (MQL) settings
- Nozzle positioning

## 7. Vibration & Stability
- chatter prevention
- Tool overhang recommendations
- Spindle speed tuning for resonance avoidance
- Workholding strategies to reduce vibration

## 8. First-Cut Verification Checklist
Pre-cut inspection points to verify setup before full program run.

## 9. Troubleshooting Guide
Common issues with ${material} and recommended fixes:
- Tool breakage
- Bad surface finish
- Dimensional errors
- Long cycle times

Format with tables, specific numbers, and clear technical guidance. Include G-code snippets where helpful.`;

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: 'You are an expert CNC machinist and manufacturing engineer.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || 'No response generated.';

    return NextResponse.json({ result: content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}