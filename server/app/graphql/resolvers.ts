import bcrypt from "bcryptjs";
import { generateToken } from "../config/jwt";
import postModel from "../models/post.model";
import userModel from "../models/user.model";
import { GraphQLError } from "graphql";
import cloudinary from "../config/cloudinary";

export const resolvers = {
  Query: {
    getPosts: async () => {
      return postModel.find().populate("author");
    },

    me: async (_: any, __: any, context: any) => {
      if (!context.user) {
        // throw new Error("No token! Please Login");
        // throw new Error("Unauthorized")
        // return null;
        throw new GraphQLError("No token! Please Login", {
          extensions: {
            code: "UNAUTHENTICATED"
          }
        });
      }
      return userModel.findById(context.user.userId);
    }
  },

  Mutation: {
    register: async (_: any, { name, email, password }: any) => {
      const hashed = await bcrypt.hash(password, 10);
      const user = await userModel.create({ name, email, password: hashed });

      return {
        token: generateToken(user._id.toString()),
        user
      };
    },

    login: async (_: any, { email, password }: any) => {
      const user = await userModel.findOne({ email });
      if (!user) throw new Error("User not found");

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) throw new Error("Invalid password");

      return {
        token: generateToken(user._id.toString()),
        user
      };
    },

    // createPost: async (_: any, args: any, context: any) => {
    //   if (!context.user) throw new Error("Unauthorized");

    //   return postModel.create({
    //     ...args,
    //     author: context.user.userId
    //   });
    // },


    createPost: async (_: any, { title, content }: any, context: any) => {
      if (!context.user) throw new Error("Unauthorized");

      const file = context.file;
      if (!file) throw new Error("Image required");

      const uploaded = await cloudinary.uploader.upload(file.path, {
        folder: "posts"
      });

      return postModel.create({
        title,
        content,
        image: {
          url: uploaded.secure_url,
          publicId: uploaded.public_id
        },
        author: context.user.userId
      });
    },

    // updatePost: async (_: any, { id, ...data }: any, context: any) => {
    //   if (!context.user) throw new Error("Unauthorized");

    //   const post = await postModel.findById(id);
    //   if (!post) throw new Error("Post not found");

    //   if (post.author.toString() !== context.user.userId) {
    //     throw new Error("Not allowed");
    //   }

    //   Object.assign(post, data);
    //   return post.save();
    // },


    updatePost: async (_: any, { id, title, content }: any, context: any) => {
      if (!context.user) throw new Error("Unauthorized");

      const post = await postModel.findById(id);
      if (!post) throw new Error("Post not found");

      if (post.author.toString() !== context.user.userId) {
        throw new Error("Not allowed");
      }

      if (context.file) {
        await cloudinary.uploader.destroy(post.image.publicId);

        const uploaded = await cloudinary.uploader.upload(context.file.path, {
          folder: "posts"
        });

        post.image = {
          url: uploaded.secure_url,
          publicId: uploaded.public_id
        };
      }

      if (title) post.title = title;
      if (content) post.content = content;

      return post.save();
    },
    

    deletePost: async (_: any, { id }: any, context: any) => {
      if (!context.user) throw new Error("Unauthorized");

      const post = await postModel.findById(id);
      if (!post) throw new Error("Post not found");

      if (post.author.toString() !== context.user.userId) {
        throw new Error("Not allowed");
      }

      await post.deleteOne();
      return "Post deleted successfully";
    }
  },
  // ✅ FIELD RESOLVERS GO HERE
  Post: {
    imageUrl: (parent: any) => parent.image?.url
  }
};
