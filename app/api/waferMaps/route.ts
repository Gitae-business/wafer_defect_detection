import { NextResponse } from 'next/server';
import admin from '@/lib/firebaseAdmin';
import { FieldPath } from 'firebase-admin/firestore';

const COLLECTION_NAME = 'wafer_defects';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const lastVisibleId = searchParams.get('lastVisibleId');
    const limit = limitParam ? parseInt(limitParam, 10) : 10;

    const db = admin.firestore();
    let query = db.collection(COLLECTION_NAME)
                  .orderBy(FieldPath.documentId())
                  .limit(limit);

    if (lastVisibleId) {
      const lastVisibleDoc = await db.collection(COLLECTION_NAME).doc(lastVisibleId).get();
      if (lastVisibleDoc.exists) {
        query = query.startAfter(lastVisibleDoc);
      }
    }

    const snapshot = await query.get();

    if (snapshot.empty) {
      return NextResponse.json({ data: [], lastVisibleId: null }, { status: 200 });
    }

    const waferData = snapshot.docs.map(doc => {
      const data = doc.data();
      const flattenedMap = data.waferMap;
      const height = data.waferMapHeight;
      const width = data.waferMapWidth;

      const waferMap = [];
      if (flattenedMap && height && width) {
        for (let i = 0; i < height; i++) {
          waferMap.push(flattenedMap.slice(i * width, (i + 1) * width));
        }
      }

      return {
        ...data,
        id: doc.id,
        waferMap: waferMap,
        waferMapDim: [height, width],
      };
    });

    const newLastVisibleId = snapshot.docs[snapshot.docs.length - 1]?.id || null;

    return NextResponse.json({ data: waferData, lastVisibleId: newLastVisibleId }, { status: 200 });

  } catch (error: any) {
    console.error('Error getting documents from Firestore:', error);
    if (error.code === 'resource-exhausted') {
      return NextResponse.json({ error: 'Firebase quota has been exceeded. Please try again later.' }, { status: 429 });
    }
    return NextResponse.json({ error: 'Failed to read data from Firestore' }, { status: 500 });
  }
}