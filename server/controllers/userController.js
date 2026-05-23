import sql from "../configs/db.js";

const getClientId = (req) => {
  // Priority: body.userId > query.userId > header > IP > anonymous
  const userId = req.body?.userId || req.query?.userId || req.headers["x-user-id"] || req.ip || "anonymous";
  return String(userId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
};

export const getUserCreations = async (req, res) => {
  try {
    // Get userId from query param (preferred) or header or IP
    const userId = req.query.userId || req.headers["x-user-id"] || req.ip || "anonymous";
    const sanitizedUserId = String(userId).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 100);
    
    // Pagination params
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 5));
    const offset = (page - 1) * limit;
    
    if (!sanitizedUserId || sanitizedUserId === 'anonymous') {
      return res.status(401).json({ success: false, message: "Please sign in to view your creations" });
    }
    
    // Get total count
    const countResult = await sql`SELECT COUNT(*) as total FROM creations WHERE user_id = ${sanitizedUserId}`;
    const total = parseInt(countResult[0]?.total || 0);
    
    // Get paginated creations
    const creations = await sql`SELECT * FROM creations WHERE user_id = ${sanitizedUserId} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;
    
    res.json({ 
      success: true, 
      creations: creations || [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasMore: offset + creations.length < total
      }
    });
  } catch (error) {
    console.error("❌ getUserCreations error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch creations" });
  }
};

export const getPublishedCreations = async (req, res) => {
  try {
    const creations = await sql`SELECT * FROM creations WHERE publish = true ORDER BY created_at DESC LIMIT 100`;
    res.json({ success: true, creations: creations || [] });
  } catch (error) {
    console.error("❌ getPublishedCreations error:", error.message);
    res.status(500).json({ success: false, message: "Failed to fetch published creations" });
  }
};

// Debug endpoint to check database user_ids
export const debugCreations = async (req, res) => {
  try {
    const stats = await sql`SELECT user_id, COUNT(*) as count FROM creations GROUP BY user_id ORDER BY count DESC LIMIT 20`;
    const total = await sql`SELECT COUNT(*) as total FROM creations`;
    res.json({ 
      success: true, 
      message: "Database debug info",
      totalCreations: total[0]?.total || 0,
      userIdStats: stats
    });
  } catch (error) {
    console.error("❌ debugCreations error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// CLEANUP: Delete all old creations (one-time use)
export const clearAllCreations = async (req, res) => {
  try {
    const { confirmDelete } = req.query;
    
    if (confirmDelete !== 'YES_DELETE_ALL') {
      return res.json({ 
        success: false, 
        message: "To delete all creations, add ?confirmDelete=YES_DELETE_ALL to the URL",
        warning: "This will permanently delete ALL creations from the database!"
      });
    }
    
    const result = await sql`DELETE FROM creations`;
    res.json({ 
      success: true, 
      message: "All creations have been deleted. Users will now start fresh with their own isolated data."
    });
  } catch (error) {
    console.error("❌ clearAllCreations error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggleLikeCreation = async (req, res) => {
  try {
    const userId = getClientId(req);
    const { id } = req.body;

    if (!id || typeof id !== 'number' && typeof id !== 'string') {
      return res.status(400).json({ success: false, message: "Invalid creation ID" });
    }

    const creationId = typeof id === 'string' ? parseInt(id, 10) : id;
    if (isNaN(creationId)) {
      return res.status(400).json({ success: false, message: "Invalid creation ID format" });
    }

    const [creation] = await sql`SELECT * FROM creations WHERE id = ${creationId}`;

    if (!creation) {
      return res.status(404).json({ success: false, message: "Creation not found" });
    }

    const currentLikes = Array.isArray(creation.likes) ? creation.likes : [];
    const userIdStr = String(userId);
    let updatedLikes;
    let message;

    if (currentLikes.includes(userIdStr)) {
      updatedLikes = currentLikes.filter((user) => user !== userIdStr);
      message = "Creation unliked";
    } else {
      updatedLikes = [...currentLikes, userIdStr];
      message = "Creation liked";
    }

    await sql`UPDATE creations SET likes = ${updatedLikes} WHERE id = ${creationId}`;

    res.json({ success: true, message, likesCount: updatedLikes.length });
  } catch (error) {
    console.error("❌ toggleLikeCreation error:", error.message);
    res.status(500).json({ success: false, message: "Failed to update like" });
  }
};
