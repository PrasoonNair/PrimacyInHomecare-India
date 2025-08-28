import type { Express } from "express";
import { z } from "zod";
import { 
  consentArtifacts, 
  abhaLinks, 
  episodes, 
  clinicalAssessments,
  medicationReconciliation,
  vitalsStream,
  inventoryKits,
  einvoiceIrn,
  upiMandates,
  insertConsentArtifactSchema,
  insertAbhaLinkSchema,
  insertEpisodeSchema,
  insertClinicalAssessmentSchema
} from "@shared/schema";
import { db } from "../db";
import { eq, and, desc } from "drizzle-orm";
import { isAuthenticated } from "../multiAuth";
import crypto from "crypto";

export function registerIndiaComplianceRoutes(app: Express) {
  
  // DPDP Act 2023 Compliance - Consent Management
  
  // Create consent artifact
  app.post("/api/compliance/consent", isAuthenticated, async (req, res) => {
    try {
      const body = insertConsentArtifactSchema.parse(req.body);
      
      // Generate hash for consent text integrity
      const textHash = crypto.createHash('sha256').update(body.consentText).digest('hex');
      
      // Get client IP and user agent for audit trail
      const ipAddress = req.ip || req.connection.remoteAddress;
      const userAgent = req.get('User-Agent');
      
      const consentData = {
        ...body,
        textHash,
        ipAddress,
        userAgent,
        deviceFingerprint: req.body.deviceFingerprint || null
      };
      
      const [consent] = await db
        .insert(consentArtifacts)
        .values(consentData)
        .returning();
      
      res.json({ success: true, consent });
    } catch (error) {
      console.error("Error creating consent:", error);
      res.status(400).json({ error: "Failed to create consent artifact" });
    }
  });
  
  // Get consent history for a subject
  app.get("/api/compliance/consent/:subjectId", isAuthenticated, async (req, res) => {
    try {
      const { subjectId } = req.params;
      const { consentType } = req.query;
      
      let query = db
        .select()
        .from(consentArtifacts)
        .where(eq(consentArtifacts.subjectId, subjectId))
        .orderBy(desc(consentArtifacts.createdAt));
      
      if (consentType) {
        query = query.where(
          and(
            eq(consentArtifacts.subjectId, subjectId),
            eq(consentArtifacts.consentType, consentType as string)
          )
        );
      }
      
      const consents = await query;
      res.json({ consents });
    } catch (error) {
      console.error("Error fetching consents:", error);
      res.status(500).json({ error: "Failed to fetch consent history" });
    }
  });
  
  // Revoke consent (DPDP right to withdraw)
  app.post("/api/compliance/consent/:id/revoke", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { revokedBy } = req.body;
      
      const [revokedConsent] = await db
        .update(consentArtifacts)
        .set({ 
          revokedAt: new Date(),
          // Note: In practice, you'd want to track who revoked it
        })
        .where(eq(consentArtifacts.id, id))
        .returning();
      
      if (!revokedConsent) {
        return res.status(404).json({ error: "Consent not found" });
      }
      
      res.json({ success: true, message: "Consent revoked successfully" });
    } catch (error) {
      console.error("Error revoking consent:", error);
      res.status(500).json({ error: "Failed to revoke consent" });
    }
  });
  
  // ABDM Integration Routes
  
  // Link ABHA number to client
  app.post("/api/abdm/abha/link", isAuthenticated, async (req, res) => {
    try {
      const body = insertAbhaLinkSchema.parse(req.body);
      
      // Check if ABHA number already exists
      const existing = await db
        .select()
        .from(abhaLinks)
        .where(eq(abhaLinks.abhaNumber, body.abhaNumber))
        .limit(1);
      
      if (existing.length > 0) {
        return res.status(400).json({ error: "ABHA number already linked" });
      }
      
      const [abhaLink] = await db
        .insert(abhaLinks)
        .values(body)
        .returning();
      
      res.json({ success: true, abhaLink });
    } catch (error) {
      console.error("Error linking ABHA:", error);
      res.status(400).json({ error: "Failed to link ABHA number" });
    }
  });
  
  // Verify ABHA number (simulation - would integrate with ABDM APIs)
  app.post("/api/abdm/abha/:id/verify", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { verificationMethod } = req.body;
      
      // In production, this would call ABDM verification APIs
      const [verifiedLink] = await db
        .update(abhaLinks)
        .set({
          verifiedAt: new Date(),
          verificationMethod: verificationMethod || 'otp'
        })
        .where(eq(abhaLinks.id, id))
        .returning();
      
      if (!verifiedLink) {
        return res.status(404).json({ error: "ABHA link not found" });
      }
      
      res.json({ success: true, message: "ABHA number verified" });
    } catch (error) {
      console.error("Error verifying ABHA:", error);
      res.status(500).json({ error: "Failed to verify ABHA number" });
    }
  });
  
  // Care Episodes Management
  
  // Create care episode
  app.post("/api/episodes", isAuthenticated, async (req, res) => {
    try {
      const body = insertEpisodeSchema.parse(req.body);
      
      const [episode] = await db
        .insert(episodes)
        .values(body)
        .returning();
      
      res.json({ success: true, episode });
    } catch (error) {
      console.error("Error creating episode:", error);
      res.status(400).json({ error: "Failed to create care episode" });
    }
  });
  
  // Get episodes for client
  app.get("/api/episodes/client/:clientId", isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      
      const clientEpisodes = await db
        .select()
        .from(episodes)
        .where(eq(episodes.clientId, clientId))
        .orderBy(desc(episodes.createdAt));
      
      res.json({ episodes: clientEpisodes });
    } catch (error) {
      console.error("Error fetching episodes:", error);
      res.status(500).json({ error: "Failed to fetch episodes" });
    }
  });
  
  // Clinical Assessments
  
  // Create assessment
  app.post("/api/assessments", isAuthenticated, async (req, res) => {
    try {
      const body = insertClinicalAssessmentSchema.parse(req.body);
      
      // Calculate score based on assessment type and raw data
      const calculatedScore = calculateAssessmentScore(body.assessmentType, body.rawData);
      
      const assessmentData = {
        ...body,
        score: calculatedScore.score,
        maxScore: calculatedScore.maxScore,
        interpretation: calculatedScore.interpretation
      };
      
      const [assessment] = await db
        .insert(clinicalAssessments)
        .values(assessmentData)
        .returning();
      
      res.json({ success: true, assessment });
    } catch (error) {
      console.error("Error creating assessment:", error);
      res.status(400).json({ error: "Failed to create assessment" });
    }
  });
  
  // Get assessments for client/episode
  app.get("/api/assessments/client/:clientId", isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const { assessmentType, episodeId } = req.query;
      
      let query = db
        .select()
        .from(clinicalAssessments)
        .where(eq(clinicalAssessments.clientId, clientId))
        .orderBy(desc(clinicalAssessments.completedAt));
      
      if (assessmentType) {
        query = query.where(
          and(
            eq(clinicalAssessments.clientId, clientId),
            eq(clinicalAssessments.assessmentType, assessmentType as string)
          )
        );
      }
      
      if (episodeId) {
        query = query.where(
          and(
            eq(clinicalAssessments.clientId, clientId),
            eq(clinicalAssessments.episodeId, episodeId as string)
          )
        );
      }
      
      const clientAssessments = await query;
      res.json({ assessments: clientAssessments });
    } catch (error) {
      console.error("Error fetching assessments:", error);
      res.status(500).json({ error: "Failed to fetch assessments" });
    }
  });
  
  // Vitals Streaming (for home monitoring devices)
  
  // Record vital signs
  app.post("/api/vitals", isAuthenticated, async (req, res) => {
    try {
      const schema = z.object({
        clientId: z.string(),
        vitalType: z.enum(['blood_pressure', 'spo2', 'glucose', 'weight', 'temperature']),
        value: z.string(),
        unit: z.string(),
        isManualEntry: z.boolean().default(false),
        deviceId: z.string().optional(),
        deviceTimestamp: z.string().optional()
      });
      
      const body = schema.parse(req.body);
      const user = req.user as any;
      
      // Check for alert thresholds
      const flags = checkVitalFlags(body.vitalType, body.value);
      
      const vitalData = {
        ...body,
        recordedBy: body.isManualEntry ? user.id : null,
        deviceTimestamp: body.deviceTimestamp ? new Date(body.deviceTimestamp) : null,
        flags
      };
      
      const [vital] = await db
        .insert(vitalsStream)
        .values(vitalData)
        .returning();
      
      // If critical flags, trigger alerts
      if (flags.includes('critical')) {
        // In production, trigger emergency protocols
        console.log(`🚨 Critical vital alert for client ${body.clientId}: ${body.vitalType} = ${body.value}`);
      }
      
      res.json({ success: true, vital, alerts: flags });
    } catch (error) {
      console.error("Error recording vital:", error);
      res.status(400).json({ error: "Failed to record vital signs" });
    }
  });
  
  // Get vitals history
  app.get("/api/vitals/client/:clientId", isAuthenticated, async (req, res) => {
    try {
      const { clientId } = req.params;
      const { vitalType, days = 30 } = req.query;
      
      const sinceDate = new Date();
      sinceDate.setDate(sinceDate.getDate() - parseInt(days as string));
      
      let query = db
        .select()
        .from(vitalsStream)
        .where(eq(vitalsStream.clientId, clientId))
        .orderBy(desc(vitalsStream.receivedAt));
      
      if (vitalType) {
        query = query.where(
          and(
            eq(vitalsStream.clientId, clientId),
            eq(vitalsStream.vitalType, vitalType as string)
          )
        );
      }
      
      const vitals = await query;
      res.json({ vitals });
    } catch (error) {
      console.error("Error fetching vitals:", error);
      res.status(500).json({ error: "Failed to fetch vital signs" });
    }
  });
  
  // Inventory Management
  
  // Get available kits
  app.get("/api/inventory/kits", isAuthenticated, async (req, res) => {
    try {
      const { status = 'available', kitType } = req.query;
      
      let query = db
        .select()
        .from(inventoryKits)
        .where(eq(inventoryKits.status, status as string))
        .orderBy(desc(inventoryKits.createdAt));
      
      if (kitType) {
        query = query.where(
          and(
            eq(inventoryKits.status, status as string),
            eq(inventoryKits.kitType, kitType as string)
          )
        );
      }
      
      const kits = await query;
      res.json({ kits });
    } catch (error) {
      console.error("Error fetching kits:", error);
      res.status(500).json({ error: "Failed to fetch inventory kits" });
    }
  });
  
  // Deploy kit to client
  app.post("/api/inventory/kits/:id/deploy", isAuthenticated, async (req, res) => {
    try {
      const { id } = req.params;
      const { clientId, expectedReturnDays = 30 } = req.body;
      
      const expectedReturn = new Date();
      expectedReturn.setDate(expectedReturn.getDate() + expectedReturnDays);
      
      const [deployedKit] = await db
        .update(inventoryKits)
        .set({
          assignedTo: clientId,
          deployedAt: new Date(),
          expectedReturn,
          status: 'deployed'
        })
        .where(eq(inventoryKits.id, id))
        .returning();
      
      if (!deployedKit) {
        return res.status(404).json({ error: "Kit not found" });
      }
      
      res.json({ success: true, kit: deployedKit });
    } catch (error) {
      console.error("Error deploying kit:", error);
      res.status(500).json({ error: "Failed to deploy kit" });
    }
  });
}

// Helper Functions

function calculateAssessmentScore(assessmentType: string, rawData: any): {
  score: number;
  maxScore: number;
  interpretation: string;
} {
  switch (assessmentType) {
    case 'barthel':
      // Barthel Index scoring (0-100)
      const barthelScore = Object.values(rawData).reduce((sum: number, value: any) => sum + (parseInt(value) || 0), 0);
      return {
        score: barthelScore,
        maxScore: 100,
        interpretation: barthelScore >= 85 ? 'independent' : 
                      barthelScore >= 60 ? 'minimal_help' :
                      barthelScore >= 40 ? 'moderate_help' : 'severe_dependency'
      };
    
    case 'berg':
      // Berg Balance Scale (0-56)
      const bergScore = Object.values(rawData).reduce((sum: number, value: any) => sum + (parseInt(value) || 0), 0);
      return {
        score: bergScore,
        maxScore: 56,
        interpretation: bergScore >= 45 ? 'low_fall_risk' :
                      bergScore >= 21 ? 'moderate_fall_risk' : 'high_fall_risk'
      };
    
    case 'gds_15':
      // Geriatric Depression Scale (0-15)
      const gdsScore = Object.values(rawData).reduce((sum: number, value: any) => sum + (parseInt(value) || 0), 0);
      return {
        score: gdsScore,
        maxScore: 15,
        interpretation: gdsScore <= 5 ? 'normal' :
                      gdsScore <= 10 ? 'mild_depression' : 'severe_depression'
      };
    
    default:
      return {
        score: 0,
        maxScore: 100,
        interpretation: 'pending_review'
      };
  }
}

function checkVitalFlags(vitalType: string, value: string): string[] {
  const flags: string[] = [];
  
  try {
    switch (vitalType) {
      case 'blood_pressure':
        const bp = JSON.parse(value);
        const systolic = parseInt(bp.systolic);
        const diastolic = parseInt(bp.diastolic);
        
        if (systolic >= 180 || diastolic >= 110) {
          flags.push('critical', 'high');
        } else if (systolic >= 140 || diastolic >= 90) {
          flags.push('high');
        } else if (systolic < 90 || diastolic < 60) {
          flags.push('low');
        }
        break;
      
      case 'spo2':
        const spo2 = parseInt(value);
        if (spo2 < 88) {
          flags.push('critical', 'low');
        } else if (spo2 < 92) {
          flags.push('low');
        }
        break;
      
      case 'glucose':
        const glucose = parseInt(value);
        if (glucose < 70 || glucose > 400) {
          flags.push('critical');
        } else if (glucose > 200) {
          flags.push('high');
        }
        break;
      
      case 'temperature':
        const temp = parseFloat(value);
        if (temp >= 39.0 || temp <= 35.0) {
          flags.push('critical');
        } else if (temp >= 37.5) {
          flags.push('high');
        }
        break;
    }
  } catch (error) {
    console.error('Error parsing vital value:', error);
  }
  
  return flags;
}