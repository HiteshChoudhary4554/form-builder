import { db, eq } from "@repo/database";
import { usersTable } from "@repo/database/models/user";
import { randomBytes, createHmac } from "node:crypto";
import * as JWT from "jsonwebtoken";
import { env } from "../env";
import {
  type CreateUserWithEmailAndPasswordInputType,
  createUserWithEmailAndPasswordInput,
  generateUserTokenPayload,
  GenerateUserTokenPayloadType,
  signInUserWithEmailAndPasswordInput,
  SignInUserWithEmailAndPasswordInputType,
} from "./model";

class UserService {
  private async getUserByEmail(email: string) {
    const result = await db.select().from(usersTable).where(eq(usersTable.email, email));
    if (!result || result.length === 0) return null;
    return result[0];
  }

  private async generateUserToken(payload: GenerateUserTokenPayloadType) {
    const { id } = await generateUserTokenPayload.parseAsync(payload);
    if (!id) throw new Error("id is empty...");
    const token = JWT.sign({ id }, env.JWT_SECRET);
    return { token };
  }

  private async hashPassword(salt: string, password: string) {
    return createHmac("sha256", salt).update(password).digest("hex");
  }

  private async verifyUserToken(token: string): Promise<GenerateUserTokenPayloadType> {
    try {
      const verificationResult = JWT.verify(token, env.JWT_SECRET) as GenerateUserTokenPayloadType;
      return verificationResult;
    } catch {
      throw new Error("Invalid Token");
    }
  }

  public async getUserInfoById(id: string) {
    const user = await db
      .select({
        id: usersTable.id,
        email: usersTable.email,
        fullName: usersTable.fullName,
        avatar: usersTable.profileImageUrl,
      })
      .from(usersTable)
      .where(eq(usersTable.id, id));

    if (!user || user.length === 0) throw new Error("User not found");
    return user[0]!;
  }

  public async createUserWithEmailAndPassword(payload: CreateUserWithEmailAndPasswordInputType) {
    // validate the payload using zod schema
    const { fullName, email, password } =
      await createUserWithEmailAndPasswordInput.parseAsync(payload);

    //check if user already exists or not
    const existingUserWithEmail = await this.getUserByEmail(email);
    if (existingUserWithEmail) throw new Error(`User with this email ${email} already exists`);

    // calculate salt and make hash of the password
    const salt = randomBytes(16).toString("hex");
    const hash = await this.hashPassword(salt, password);

    // insert the user into the database
    const userInsertResult = await db
      .insert(usersTable)
      .values({ email, fullName, salt, password: hash })
      .returning({
        id: usersTable.id,
      });

    // check if user exists or not
    if (!userInsertResult || userInsertResult.length === 0 || !userInsertResult[0]?.id)
      throw new Error("Something went wrong while creating user");

    const userId = userInsertResult[0].id;

    const { token } = await this.generateUserToken({ id: userId });

    // return user id after successful creation of user
    return {
      id: userId,
      token,
    };
  }

  public async signInUserWithEmailAndPassword(payload: SignInUserWithEmailAndPasswordInputType) {
    // take input and validate it
    const { email, password } = await signInUserWithEmailAndPasswordInput.parseAsync(payload);

    // check email exist or not
    const user = await this.getUserByEmail(email);
    // if exist then hash pass and match it

    if (!user || !user?.salt)
      throw new Error(`Salt of the User or this email ${email} does not exist`);

    const hashPassword = await this.hashPassword(user.salt, password);

    if (hashPassword !== user.password) {
      throw new Error("Invalid email or password");
    }
    // match then create token

    const userId = user.id;

    const { token } = await this.generateUserToken({ id: userId });

    // return id
    return {
      id: userId,
      token,
    };
  }

  public async verifyAndDecodeUserToken(token: string) {
    const { id } = await this.verifyUserToken(token);
    return { id };
  }
}
export default UserService;
