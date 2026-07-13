export interface PostResult {
  postId: string;
}

export interface CommentResult {
  commentId: string;
}

export interface FacebookProvider {
  publishPagePost(message: string, imageUrl?: string): Promise<PostResult>;
  publishFirstComment(postId: string, message: string): Promise<CommentResult>;
  deletePost(postId: string): Promise<void>;
}

export class MockFacebookProvider implements FacebookProvider {
  constructor(private readonly failComment = false) {}

  async publishPagePost(): Promise<PostResult> {
    return { postId: "mock-post-id" };
  }

  async publishFirstComment(): Promise<CommentResult> {
    if (this.failComment) throw new Error("Comment failed");
    return { commentId: "mock-comment-id" };
  }

  async deletePost(): Promise<void> {}
}

export class MetaGraphFacebookProvider implements FacebookProvider {
  constructor(
    private readonly pageId: string,
    private readonly pageAccessToken: string,
    private readonly graphVersion = "v20.0",
  ) {}

  async publishPagePost(message: string, imageUrl?: string): Promise<PostResult> {
    const params = new URLSearchParams({ message, access_token: this.pageAccessToken });
    if (imageUrl) params.set("link", imageUrl);
    const response = await fetch(`https://graph.facebook.com/${this.graphVersion}/${this.pageId}/feed`, {
      method: "POST",
      body: params,
    });
    const data = (await response.json()) as { id?: string; error?: { message?: string } };
    if (!response.ok || !data.id) throw new Error(data.error?.message ?? "Facebook post failed");
    return { postId: data.id };
  }

  async publishFirstComment(postId: string, message: string): Promise<CommentResult> {
    const response = await fetch(`https://graph.facebook.com/${this.graphVersion}/${postId}/comments`, {
      method: "POST",
      body: new URLSearchParams({ message, access_token: this.pageAccessToken }),
    });
    const data = (await response.json()) as { id?: string; error?: { message?: string } };
    if (!response.ok || !data.id) throw new Error(data.error?.message ?? "Facebook comment failed");
    return { commentId: data.id };
  }

  async deletePost(postId: string): Promise<void> {
    await fetch(`https://graph.facebook.com/${this.graphVersion}/${postId}?access_token=${encodeURIComponent(this.pageAccessToken)}`, {
      method: "DELETE",
    });
  }
}
