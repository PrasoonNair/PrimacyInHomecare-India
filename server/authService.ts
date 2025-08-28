import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { db } from "./db";
import { 
  roleCredentials, 
  users, 
  passwordResetTokens, 
  loginAuditLog,
  type LoginRequest,
  type RoleCredential,
  type User,
  type UpsertUser
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

export class AuthService {
  private static instance: AuthService;
  
  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  async hashPassword(password: string): Promise<string> {
    const saltRounds = 12;
    return bcrypt.hash(password, saltRounds);
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async createRoleCredential(
    username: string,
    password: string,
    role: string,
    fullName: string,
    district?: string,
    email?: string
  ): Promise<RoleCredential> {
    const passwordHash = await this.hashPassword(password);
    
    const [credential] = await db.insert(roleCredentials).values({
      username,
      passwordHash,
      role: role as any,
      fullName,
      district,
      email,
      isActive: true,
    }).returning();

    return credential;
  }

  async getRoleCredentialByUsernameAndRole(username: string, role: string): Promise<RoleCredential | null> {
    const [credential] = await db.select()
      .from(roleCredentials)
      .where(and(
        eq(roleCredentials.username, username),
        eq(roleCredentials.role, role as any),
        eq(roleCredentials.isActive, true)
      ));
    return credential || null;
  }

  async authenticateWithPassword(loginData: LoginRequest, ipAddress?: string, userAgent?: string): Promise<User | null> {
    try {
      // Find credential by username and role
      const [credential] = await db.select()
        .from(roleCredentials)
        .where(and(
          eq(roleCredentials.username, loginData.username),
          eq(roleCredentials.role, loginData.role),
          eq(roleCredentials.isActive, true)
        ));

      if (!credential) {
        await this.logLoginAttempt(loginData.username, loginData.role, false, "Invalid credentials", ipAddress, userAgent);
        return null;
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(loginData.password, credential.passwordHash);
      
      if (!isPasswordValid) {
        await this.logLoginAttempt(loginData.username, loginData.role, false, "Invalid password", ipAddress, userAgent);
        return null;
      }

      // Find or create user record
      let [user] = await db.select()
        .from(users)
        .where(and(
          eq(users.email, credential.email || credential.username),
          eq(users.role, credential.role)
        ));

      if (!user) {
        // Create user record from credential
        const userData: UpsertUser = {
          email: credential.email || credential.username,
          username: credential.username,
          firstName: credential.fullName.split(' ')[0],
          lastName: credential.fullName.split(' ').slice(1).join(' ') || '',
          role: credential.role as any,
          status: 'active' as const,
          district: credential.district,
          authMethod: 'password',
          language: 'en',
          lastLogin: new Date(),
        };

        [user] = await db.insert(users).values(userData).returning();
      } else {
        // Update last login
        [user] = await db.update(users)
          .set({ lastLogin: new Date() })
          .where(eq(users.id, user.id))
          .returning();
      }

      await this.logLoginAttempt(loginData.username, loginData.role, true, null, ipAddress, userAgent);
      return user;

    } catch (error) {
      console.error("Authentication error:", error);
      await this.logLoginAttempt(loginData.username, loginData.role, false, error instanceof Error ? error.message : "Unknown error", ipAddress, userAgent);
      return null;
    }
  }

  async logLoginAttempt(
    username: string,
    role: string,
    success: boolean,
    errorMessage?: string | null,
    ipAddress?: string,
    userAgent?: string
  ) {
    try {
      await db.insert(loginAuditLog).values({
        username,
        role: role as any,
        ipAddress,
        userAgent,
        loginMethod: 'password',
        success,
        errorMessage,
      });
    } catch (error) {
      console.error("Failed to log login attempt:", error);
    }
  }

  async authenticateWithoutRole(username: string, password: string, ipAddress?: string, userAgent?: string): Promise<any | null> {
    try {
      // Find any active credential with this username
      const [credential] = await db.select()
        .from(roleCredentials)
        .where(and(
          eq(roleCredentials.username, username),
          eq(roleCredentials.isActive, true)
        ));

      if (!credential) {
        console.log(`Authentication failed: No credential found for ${username}`);
        return null;
      }

      const isValidPassword = await this.verifyPassword(password, credential.passwordHash);
      if (!isValidPassword) {
        console.log(`Authentication failed: Invalid password for ${username}`);
        return null;
      }

      console.log(`Authentication successful for ${username} (${credential.role})`);

      // Check if user exists in users table
      let [user] = await db.select()
        .from(users)
        .where(eq(users.username, credential.username))
        .limit(1);

      if (!user) {
        // Create user record from credential
        const userData: UpsertUser = {
          email: credential.email || credential.username,
          username: credential.username,
          firstName: credential.fullName.split(' ')[0],
          lastName: credential.fullName.split(' ').slice(1).join(' ') || '',
          role: credential.role as any,
          status: 'active' as const,
          district: credential.district,
          authMethod: 'password',
          language: 'en',
          lastLogin: new Date(),
        };

        [user] = await db.insert(users).values(userData).returning();
      } else {
        // Update last login
        [user] = await db.update(users)
          .set({ lastLogin: new Date() })
          .where(eq(users.id, user.id))
          .returning();
      }

      await this.logLoginAttempt(credential.username, credential.role, true, null, ipAddress, userAgent);
      return user;
    } catch (error) {
      console.error("Authentication error:", error);
      await this.logLoginAttempt(username, 'unknown', false, error instanceof Error ? error.message : "Unknown error", ipAddress, userAgent);
      return null;
    }
  }

  async createPasswordResetToken(email: string): Promise<string> {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await db.insert(passwordResetTokens).values({
      email,
      token,
      expiresAt,
      used: false,
    });

    return token;
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    try {
      // Find valid token
      const [resetToken] = await db.select()
        .from(passwordResetTokens)
        .where(and(
          eq(passwordResetTokens.token, token),
          eq(passwordResetTokens.used, false)
        ));

      if (!resetToken || resetToken.expiresAt < new Date()) {
        return false;
      }

      // Find credential by email
      const [credential] = await db.select()
        .from(roleCredentials)
        .where(eq(roleCredentials.email, resetToken.email));

      if (!credential) {
        return false;
      }

      // Update password
      const newPasswordHash = await this.hashPassword(newPassword);
      await db.update(roleCredentials)
        .set({ passwordHash: newPasswordHash })
        .where(eq(roleCredentials.id, credential.id));

      // Mark token as used
      await db.update(passwordResetTokens)
        .set({ used: true })
        .where(eq(passwordResetTokens.id, resetToken.id));

      return true;
    } catch (error) {
      console.error("Password reset error:", error);
      return false;
    }
  }

  async deactivateCredential(username: string, role: string): Promise<boolean> {
    try {
      const result = await db.update(roleCredentials)
        .set({ isActive: false })
        .where(and(
          eq(roleCredentials.username, username),
          eq(roleCredentials.role, role as any)
        ));

      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error("Failed to deactivate credential:", error);
      return false;
    }
  }

  async changePassword(username: string, role: string, oldPassword: string, newPassword: string): Promise<boolean> {
    try {
      const [credential] = await db.select()
        .from(roleCredentials)
        .where(and(
          eq(roleCredentials.username, username),
          eq(roleCredentials.role, role as any),
          eq(roleCredentials.isActive, true)
        ));

      if (!credential) {
        return false;
      }

      const isOldPasswordValid = await this.verifyPassword(oldPassword, credential.passwordHash);
      if (!isOldPasswordValid) {
        return false;
      }

      const newPasswordHash = await this.hashPassword(newPassword);
      await db.update(roleCredentials)
        .set({ passwordHash: newPasswordHash })
        .where(eq(roleCredentials.id, credential.id));

      return true;
    } catch (error) {
      console.error("Change password error:", error);
      return false;
    }
  }

  async getAllCredentials(): Promise<Omit<RoleCredential, 'passwordHash'>[]> {
    const credentials = await db.select({
      id: roleCredentials.id,
      username: roleCredentials.username,
      role: roleCredentials.role,
      district: roleCredentials.district,
      fullName: roleCredentials.fullName,
      email: roleCredentials.email,
      isActive: roleCredentials.isActive,
      createdAt: roleCredentials.createdAt,
      updatedAt: roleCredentials.updatedAt,
    }).from(roleCredentials);

    return credentials;
  }

  async getCredentialsByRole(role: string): Promise<Omit<RoleCredential, 'passwordHash'>[]> {
    const credentials = await db.select({
      id: roleCredentials.id,
      username: roleCredentials.username,
      role: roleCredentials.role,
      district: roleCredentials.district,
      fullName: roleCredentials.fullName,
      email: roleCredentials.email,
      isActive: roleCredentials.isActive,
      createdAt: roleCredentials.createdAt,
      updatedAt: roleCredentials.updatedAt,
    }).from(roleCredentials)
    .where(eq(roleCredentials.role, role as any));

    return credentials;
  }
}

export const authService = AuthService.getInstance();