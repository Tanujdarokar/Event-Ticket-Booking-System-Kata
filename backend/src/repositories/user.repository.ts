import { UserModel } from "../models/user.model";
import { getTestDatabase } from "../test/test-database";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export const userRepository = {
  async findByEmail(email: string) {
    if (process.env.NODE_ENV === "test") {
      return getTestDatabase().collection("users").findOne({ email });
    }

    return UserModel.findOne({ email }).exec();
  },

  async create(input: RegisterUserInput) {
    if (process.env.NODE_ENV === "test") {
      const now = new Date();
      const user = {
        ...input,
        role: "user",
        createdAt: now,
        updatedAt: now,
      };
      const result = await getTestDatabase()
        .collection("users")
        .insertOne(user);
      return { ...user, _id: result.insertedId };
    }

    return UserModel.create(input);
  },
};
