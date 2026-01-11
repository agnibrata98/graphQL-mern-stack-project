import mongoose from "mongoose";

export interface IPost extends mongoose.Document {
  title: string;
  content: string;
  image: {
    url: string;
    publicId: string;
  };
  author: mongoose.Types.ObjectId;
}

const postSchema = new mongoose.Schema<IPost>(
  {
    title: String,
    content: String,
    image: {
      url: String,
      publicId: String
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
);

export default mongoose.model<IPost>("Post", postSchema);
